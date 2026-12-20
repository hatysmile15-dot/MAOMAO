package com.bandnav.amazfit

import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Lightweight local-only HTTP server on 127.0.0.1:8765.
 * Zepp App's Side Service polls GET /nav over loopback to push updates to Amazfit Active 3 Premium.
 */
object LocalNavServer {
    private const val PORT = 8765
    private val running = AtomicBoolean(false)
    private var serverSocket: ServerSocket? = null
    private val executor = Executors.newCachedThreadPool()

    fun start() {
        if (!running.compareAndSet(false, true)) return
        executor.execute {
            try {
                val ss = ServerSocket(PORT, 16, InetAddress.getByName("127.0.0.1"))
                serverSocket = ss
                while (running.get()) {
                    val client = ss.accept()
                    executor.execute { handleClient(client) }
                }
            } catch (_: Exception) {
                running.set(false)
            }
        }
    }

    fun stop() {
        running.set(false)
        try {
            serverSocket?.close()
        } catch (_: Exception) {}
        serverSocket = null
    }

    private fun handleClient(socket: Socket) {
        socket.use { s ->
            try {
                s.soTimeout = 2000
                val reader = BufferedReader(InputStreamReader(s.getInputStream()))
                val requestLine = reader.readLine() ?: return
                val path = requestLine.split(" ").getOrNull(1) ?: "/"

                val body = when {
                    path.startsWith("/status") -> """{"ok":true,"service":"BandNavAmazfitBridge"}"""
                    else -> NavStateStore.current.toJson()
                }
                val bytes = body.toByteArray(Charsets.UTF_8)
                val out = OutputStreamWriter(s.getOutputStream(), Charsets.UTF_8)
                out.write("HTTP/1.1 200 OK
")
                out.write("Content-Type: application/json; charset=utf-8
")
                out.write("Access-Control-Allow-Origin: *
")
                out.write("Content-Length: ${bytes.size}
")
                out.write("Connection: close

")
                out.write(body)
                out.flush()
            } catch (_: Exception) {}
        }
    }
}
