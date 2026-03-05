import { registerRootComponent } from 'expo';

//import messaging from '@react-native-firebase/messaging';
import { getMessaging, setBackgroundMessageHandler } from '@react-native-firebase/messaging';

import App from './App';

// Register background handler for Firebase notifications
// messaging().setBackgroundMessageHandler(async remoteMessage => {
  //console.log('Message handled in the background!', remoteMessage);
  // You can process the notification here if needed
//});
setBackgroundMessageHandler(getMessaging(), async remoteMessage =>{

});

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
