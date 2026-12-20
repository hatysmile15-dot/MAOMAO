package com.bandnav.amazfit

import org.json.JSONObject

data class NavState(
    val active: Boolean = false,
    val maneuver: String = "idle",
    val distanceText: String = "--",
    val distanceMeters: Int = -1,
    val street: String = "",
    val eta: String = "",
    val remainingTime: String = "",
    val remainingDist: String = "",
    val updatedAt: Long = System.currentTimeMillis()
) {
    fun toJson(): String {
        val obj = JSONObject()
        obj.put("active", active)
        obj.put("maneuver", maneuver)
        obj.put("distanceText", distanceText)
        obj.put("distanceMeters", distanceMeters)
        obj.put("street", street)
        obj.put("eta", eta)
        obj.put("remainingTime", remainingTime)
        obj.put("remainingDist", remainingDist)
        obj.put("updatedAt", updatedAt)
        return obj.toString()
    }
}

object NavStateStore {
    @Volatile
    var current: NavState = NavState()

    @Volatile
    var onChange: ((NavState) -> Unit)? = null

    fun update(state: NavState) {
        current = state
        onChange?.invoke(state)
    }
}
