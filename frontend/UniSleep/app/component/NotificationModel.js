import * as Notifications from "expo-notifications";


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


export async function requestNotificationPermissions() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") {
    console.warn("Permessi per le notifiche non concessi!");
    return false;
  }
  return true;
}


export async function scheduleNotification(title, body, triggerDate) {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return;

  console.log(`Notifica programmata: ${title} - ${body} alle ${triggerDate}`);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: title,
      body: body,
    },
    trigger: { date: triggerDate }, 
  });
}
