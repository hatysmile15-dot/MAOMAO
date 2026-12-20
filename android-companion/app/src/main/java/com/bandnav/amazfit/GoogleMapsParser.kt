package com.bandnav.amazfit

import java.util.Locale
import java.util.regex.Pattern

object GoogleMapsParser {

    private val DIST_PATTERN = Pattern.compile("""(\d+(?:[.,]\d+)?)\s*(km|m|mi|ft)\b""", Pattern.CASE_INSENSITIVE)
    private val ETA_PATTERN = Pattern.compile("""\b(\d{1,2}:\d{2}(?:\s*[AP]M)?)\b""", Pattern.CASE_INSENSITIVE)

    fun parse(title: String, text: String, subText: String): NavState {
        val combined = "$title $text".trim()
        if (combined.isBlank()) {
            return NavState(active = false)
        }

        val distanceText = extractDistanceText(title) ?: extractDistanceText(text) ?: "--"
        val distanceMeters = parseMeters(distanceText)
        val maneuver = detectManeuver(combined)

        // Extract remaining time / distance / ETA from subText (e.g. "12 min · 4.2 km · 18:24 ETA")
        val parts = subText.split("·", "•", "–", "-").map { it.trim() }.filter { it.isNotEmpty() }
        var remainingTime = ""
        var remainingDist = ""
        var eta = ""

        for (p in parts) {
            val etaMatcher = ETA_PATTERN.matcher(p)
            if (etaMatcher.find() && eta.isEmpty()) {
                eta = etaMatcher.group(1) ?: ""
            } else if ((p.contains("km", true) || p.contains("mi", true) || p.endsWith(" m", true)) && remainingDist.isEmpty()) {
                remainingDist = p
            } else if ((p.contains("min", true) || p.contains("phút", true) || p.contains("hr", true) || p.contains("giờ", true)) && remainingTime.isEmpty()) {
                remainingTime = p
            }
        }

        val street = if (text.isNotBlank()) text else title

        return NavState(
            active = true,
            maneuver = maneuver,
            distanceText = distanceText,
            distanceMeters = distanceMeters,
            street = street.take(80),
            eta = eta,
            remainingTime = remainingTime,
            remainingDist = remainingDist,
            updatedAt = System.currentTimeMillis()
        )
    }

    private fun extractDistanceText(raw: String): String? {
        val m = DIST_PATTERN.matcher(raw)
        return if (m.find()) "${m.group(1)} ${m.group(2)}" else null
    }

    private fun parseMeters(distText: String): Int {
        val m = DIST_PATTERN.matcher(distText)
        if (!m.find()) return -1
        val num = (m.group(1) ?: "0").replace(",", ".").toDoubleOrNull() ?: return -1
        return when ((m.group(2) ?: "m").lowercase(Locale.ROOT)) {
            "km" -> (num * 1000.0).toInt()
            "mi" -> (num * 1609.34).toInt()
            "ft" -> (num * 0.3048).toInt()
            else -> num.toInt()
        }
    }

    private fun detectManeuver(raw: String): String {
        val s = raw.lowercase(Locale.ROOT)
        return when {
            s.contains("arrive") || s.contains("destination") || s.contains("đến nơi") || s.contains("điểm đến") -> "arrive"
            s.contains("roundabout") || s.contains("vòng xuyến") || s.contains("bùng binh") -> {
                if (s.contains("right") || s.contains("phải")) "roundabout_right" else "roundabout_left"
            }
            s.contains("u-turn") || s.contains("quay đầu") -> {
                if (s.contains("right") || s.contains("phải")) "uturn_right" else "uturn_left"
            }
            s.contains("sharp left") || s.contains("ngoặt trái") -> "sharp_left"
            s.contains("sharp right") || s.contains("ngoặt phải") -> "sharp_right"
            s.contains("slight left") || s.contains("keep left") || s.contains("chếch trái") || s.contains("đi bên trái") -> "slight_left"
            s.contains("slight right") || s.contains("keep right") || s.contains("chếch phải") || s.contains("đi bên phải") -> "slight_right"
            s.contains("turn left") || s.contains("rẽ trái") || s.contains("quẹo trái") || s.contains(" left") -> "left"
            s.contains("turn right") || s.contains("rẽ phải") || s.contains("quẹo phải") || s.contains(" right") -> "right"
            s.contains("merge") || s.contains("nhập làn") -> "merge"
            else -> "straight"
        }
    }
}
