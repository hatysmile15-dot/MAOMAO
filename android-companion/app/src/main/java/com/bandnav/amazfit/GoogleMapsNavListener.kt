package com.bandnav.amazfit

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

class GoogleMapsNavListener : NotificationListenerService() {

    companion object {
        private const val MAPS_PKG = "com.google.android.apps.maps"
    }

    override fun onListenerConnected() {
        super.onListenerConnected()
        LocalNavServer.start()
        activeNotifications?.firstOrNull { it.packageName == MAPS_PKG }?.let { processSbn(it) }
    }

    override fun onNotificationPosted(sbn: StatusBarNotification) {
        if (sbn.packageName != MAPS_PKG) return
        processSbn(sbn)
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification) {
        if (sbn.packageName != MAPS_PKG) return
        NavStateStore.update(NavState(active = false))
    }

    private fun processSbn(sbn: StatusBarNotification) {
        val extras = sbn.notification.extras ?: return
        val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
        val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
        val subText = extras.getCharSequence(Notification.EXTRA_SUB_TEXT)?.toString().orEmpty()

        // Only track ongoing navigation notifications
        if ((sbn.notification.flags and Notification.FLAG_ONGOING_EVENT) == 0 && subText.isBlank()) {
            return
        }
        val state = GoogleMapsParser.parse(title, text, subText)
        NavStateStore.update(state)
    }
}
