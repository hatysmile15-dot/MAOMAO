package com.bandnav.amazfit

import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.NotificationManagerCompat

class MainActivity : AppCompatActivity() {

    private lateinit var tvStatus: TextView
    private lateinit var tvPreview: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        LocalNavServer.start()

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 80, 48, 48)
        }

        val title = TextView(this).apply {
            text = "BandNav cho Amazfit Active 3 Premium"
            textSize = 22f
        }
        tvStatus = TextView(this).apply {
            textSize = 15f
            setPadding(0, 24, 0, 24)
        }
        tvPreview = TextView(this).apply {
            textSize = 14f
            setPadding(0, 12, 0, 32)
        }

        val btnPerm = Button(this).apply {
            text = "1. Cấp quyền đọc thông báo (Google Maps)"
            setOnClickListener {
                startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
            }
        }

        val btnTestRight = Button(this).apply {
            text = "Gửi thử: Rẽ phải 100 m"
            setOnClickListener {
                NavStateStore.update(
                    NavState(
                        active = true,
                        maneuver = "right",
                        distanceText = "100 m",
                        distanceMeters = 100,
                        street = "Rẽ phải vào đường Lê Lợi",
                        eta = "18:30",
                        remainingTime = "9 phút",
                        remainingDist = "2,8 km"
                    )
                )
            }
        }

        val btnTestStop = Button(this).apply {
            text = "Dừng dẫn đường thử"
            setOnClickListener {
                NavStateStore.update(NavState(active = false))
            }
        }

        root.addView(title)
        root.addView(tvStatus)
        root.addView(tvPreview)
        root.addView(btnPerm)
        root.addView(btnTestRight)
        root.addView(btnTestStop)
        setContentView(root)

        NavStateStore.onChange = { state ->
            runOnUiThread { renderState(state) }
        }
    }

    override fun onResume() {
        super.onResume()
        val enabled = NotificationManagerCompat.getEnabledListenerPackages(this).contains(packageName)
        tvStatus.text = if (enabled) {
            "Trạng thái: Đã cấp quyền đọc thông báo • Bridge chạy tại http://127.0.0.1:8765/nav"
        } else {
            "Trạng thái: Chưa cấp quyền đọc thông báo. Bấm nút bên dưới để bật."
        }
        renderState(NavStateStore.current)
    }

    private fun renderState(state: NavState) {
        tvPreview.text = if (state.active) {
            "Đang gửi lên đồng hồ:
• Hướng: ${state.maneuver}
• Khoảng cách: ${state.distanceText}
• Đường: ${state.street}
• Còn lại: ${state.remainingTime} • ${state.remainingDist} (ETA ${state.eta})"
        } else {
            "Đang chờ chỉ đường từ Google Maps..."
        }
    }
}
