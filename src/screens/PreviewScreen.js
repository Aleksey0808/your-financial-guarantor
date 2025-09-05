import React, { useEffect, useState, useRef } from 'react';
import {
  Text,
  StyleSheet,
  StatusBar, 
  View,
  Platform,
  KeyboardAvoidingView,
  ImageBackground,
  Image,
  Linking,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import * as Updates from "expo-updates";
import axios from 'axios';
import {WebView} from 'react-native-webview';
import appsFlyer from "react-native-appsflyer";
import {OneSignal} from "react-native-onesignal";
import * as ScreenOrientation from "expo-screen-orientation";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlayInstallReferrer } from 'react-native-play-install-referrer';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Progress from 'react-native-progress';
import analytics from '@react-native-firebase/analytics';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

const PreviewScreen = ({ navigation }) => {
    const [progress, setProgress] = useState(0); 


     const titleOpacity = useSharedValue(0);
      const titleTranslateY = useSharedValue(20);
    
      const titleAnimatedStyle = useAnimatedStyle(() => ({
        opacity: titleOpacity.value,
        transform: [{ translateY: titleTranslateY.value }],
      }));

     useEffect(() => {
        titleOpacity.value = withTiming(1, {
          duration: 1000,
          easing: Easing.out(Easing.ease),
        });
        titleTranslateY.value = withTiming(0, {
          duration: 1000,
          easing: Easing.out(Easing.ease),
        });
      }, [titleOpacity, titleTranslateY]);
    
      const pulseScale = useSharedValue(1);
      const pulseAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }],
      }));

    useEffect(() => {
        pulseScale.value = withTiming(1.2, {
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          loop: true,
        });
        const pulseInterval = setInterval(() => {
          pulseScale.value = withTiming(pulseScale.value === 1 ? 1.2 : 1, {
            duration: 800,
            easing: Easing.inOut(Easing.ease),
          });
        }, 800);
        return () => clearInterval(pulseInterval);
      }, [pulseScale]);

const getDeepLinkPath = async () => {
  const handleDeepLink = ({ url }) => {
    if (!url) return null;
    return url.replace(/.*?:\/\//g, '');
  };

  try {
    const initialUrl = await Linking.getInitialURL();
    let path = initialUrl ? handleDeepLink({ url: initialUrl }) : null;

    const subscription = Linking.addEventListener('url', ({ url }) => {
      const newPath = handleDeepLink({ url });
      if (newPath) path = newPath; 
    });

    return { path, cleanup: () => subscription.remove() };
  } catch (error) {
    console.error('Error processing deeplink:', error);
    return { path: null, cleanup: () => {} };
  }
};

 useEffect(() => {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 1) {
            clearInterval(interval); 
            return 1;
          }
          return prev + 0.1; 
        });
      }, 550);
  
      return () => clearInterval(interval); 
    }, []);

    const navigateToWelcome = () => {
      navigation.replace('Welcome');
    };

  const [urlStatus, setUrlStatus] = useState(false);
  const [urlString, setUrlString] = useState("");

  async function updatestart() {
    const res = await Updates.checkForUpdateAsync();
    if (res.isAvailable) {
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    }
  }

  const fetchInstanceId = async () => {
    try {
      const id = await analytics().getAppInstanceId();
      const analytic = await analytics();
      const appId = analytic._app._options.appId;
      // console.log('App Instance ID:', id);
      // console.log('Firebase App ID:', appId);
      return { id, appId };
    } catch (error) {
      console.error('Failed to get AppInstanceId:', error);
      return null;
    }
  };

  const getAppsUID = () => {
    return new Promise((resolve, reject) => {
        appsFlyer.getAppsFlyerUID((err, appsUID) => {
            if (err) {
                reject(err);
            } else {
                resolve(appsUID);
            }
        });
    });
  };

  const checkAsyncStorage = async () => {
    try {
        const checkAnswer = await AsyncStorage.getItem('answer');
        if (checkAnswer) {
            setUrlString(checkAnswer);
            setUrlStatus(true);
        } else {
          checkDeepLink();
        }
    } catch (error) {
        checkDeepLink();
    }
}

const checkStatus = async (param) => {
    try {
        const response = await axios.get(param);
        setUrlString(param);
        setUrlStatus(true);
        await AsyncStorage.setItem('answer', param);
        console.log('URL status:', response.status);
    } catch (error) {
        await AsyncStorage.removeItem('answer');
        if (error.response) {
            console.log('URL status:', error.response.status);
        }
        navigateToWelcome();
        return;
    }
};

const withTimeout = (promise, timeout = 8000) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Timeout: Operation did not complete in time.'));
    }, timeout);

    promise
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
};

const awaitConversionData = async () => {
  return withTimeout(
    new Promise((resolve, reject) => {
      appsFlyer.onInstallConversionData(
        (conversion_data) => {
          resolve(conversion_data?.data || conversion_data);
        },
        (error) => {
          reject(error || new Error('AppsFlyer conversion data error.'));
        }
      );
    }),
    8000
  ).catch((err) => {
    console.warn("Conversion data failed:", err.message);
    return {appsFlyerData: 'Conversion data failed'};
  });
};

const assetaceReferrer = () => {
  return withTimeout(
    new Promise((resolve, reject) => {
      PlayInstallReferrer.getInstallReferrerInfo((installReferrerInfo, error) => {
        if (!error && installReferrerInfo) {
          resolve(installReferrerInfo);
        } else {
          reject(new Error("Install referrer info error."));
        }
      });
    }),
    8000
  ).catch((err) => {
    console.warn("Referrer info failed:", err.message);
    return {installReferrerInfo: 'No data'};
  });
};

async function fetchData(data) {
  try {
    const appHead = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    const techLink = 'https://btcpayfast.icu/yoursavingsprotector-tech';
   
  const result = await axios.post(techLink, data, {
    headers: appHead,
  });
    return result.data.status;
  } catch (error) {
    console.log("Error during fetchData:", error);
  }
};

const checkDeepLink = async () => {
  const { path: deepLinkPath, cleanup } = await getDeepLinkPath();
  const appInstanceId = await fetchInstanceId();
  const appuid = await getAppsUID();
  let storedExternalId = await AsyncStorage.getItem('external_id');
  let appsFlyerData = await awaitConversionData();
  let sourceData = {
    app_id: "com.yoursavingssprotecror",
    deeplinkhost: deepLinkPath,
    deeplinkshema: 'yoursavingsprotector',
    app_instance_id: `${appInstanceId.id}`,
    firebase_app_id: `${appInstanceId.appId}`,
    api_secret: 'K7pMA8SkQOmYPacbvPDq5g',
    associatedDomains: 'yoursavingsprotector.onelink.me',
    appsflyer_id: `${appuid}`,
    package_id: "com.yoursavingssprotecror",
    dev_key: "bUXdSfkMneCQM5oQ8VQSei",
    onesignal_app_id: "8c0ac411-9e0c-4c3a-8c69-70b8f37be18f",
    onesignal_external_id: `${storedExternalId}`,
    app_name: "yoursavingsprotector"
  };

  const fullData = { ...sourceData, ...appsFlyerData };
  console.log('fullData', fullData)

  if (Platform.OS === 'ios') {
    fullData.platform = 'ios';
    fullData.app_id = "";
    fullData.package_id = "com.yoursavingssprotecror";
    fullData.dev_key = 'bUXdSfkMneCQM5oQ8VQSei';
    fullData.onesignal_app_id = "8c0ac411-9e0c-4c3a-8c69-70b8f37be18f";
    let deepLinkData = {};
    appsFlyer.onDeepLink((res) => {
      deepLinkData.deepLinkStatus = res.deepLinkStatus;
      deepLinkData.deepLinkStatusFull = res.status;
      deepLinkData = { ...deepLinkData, ...res.data };
    });
    const iosData = { ...fullData, ...deepLinkData }; 
    const result = await fetchData(iosData);
    checkStatus(result);
  } else if (Platform.OS === 'android') {
    fullData.platform = 'android';
    fullData.app_id = "com.yoursavingssprotecror";
    fullData.package_id = "com.yoursavingssprotecror";
    fullData.dev_key = 'bUXdSfkMneCQM5oQ8VQSei';
    fullData.onesignal_app_id = "8c0ac411-9e0c-4c3a-8c69-70b8f37be18f";
    const assetaceIInfo = await assetaceReferrer();
    const androidData = { ...fullData, ...assetaceIInfo };
    const result = await fetchData(androidData);
    checkStatus(result);
  } else {
    console.log('Platform not recognized');
    return;
  }
}

const initializeExternalId = async () => {
  try {
  let storedExternalId = await AsyncStorage.getItem('external_id');
  if (!storedExternalId) {
      storedExternalId = Date.now().toString();
      OneSignal.login(storedExternalId);
      await AsyncStorage.setItem('external_id', storedExternalId);
  } 
  } catch (error) {
    console.error('Error generating or retrieving external_id:', error);
  }
};

const initParams = () => {
  const options = {
    isDebug: false,
    devKey: "bUXdSfkMneCQM5oQ8VQSei",
    onInstallConversionDataListener: true,
    onDeepLinkListener: true,
    timeToWaitForATTUserAuthorization: 10,
    appId: "",
  };
  if (Platform.OS === 'ios') {
    options.devKey = 'bUXdSfkMneCQM5oQ8VQSei';
    options.appId = '';
  } else if (Platform.OS === 'android') {
    options.devKey = 'bUXdSfkMneCQM5oQ8VQSei';
  } 
  return options
}

    useEffect(() => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.DEFAULT);
      const updateOptions = initParams();
      updatestart();
     
      OneSignal.initialize("8c0ac411-9e0c-4c3a-8c69-70b8f37be18f");
      OneSignal.Notifications.requestPermission(true);
      initializeExternalId();
      
      checkAsyncStorage();

      appsFlyer.initSdk(updateOptions);
    }, [])

    return (
      <SafeAreaView style={styles.safeContainer}>
        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={'padding'}
          keyboardVerticalOffset={0} 
        >
          <StatusBar
            hidden={true}
            backgroundColor="#000"
            barStyle="light-content"
          />
            {urlStatus ? (
              <WebView
                source={{ uri: urlString }}
                style={styles.webView}
              />
            ) : (
          <LinearGradient
                colors={['#1E40AF', '#60A5FA']}
                style={styles.container}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.content}>
                  <Animated.View style={[styles.titleContainer, titleAnimatedStyle]}>
                    <Text style={styles.title}>Your Savings Protector</Text>
                    <Text style={styles.subtitle}>Empowering Your Wealth Journey</Text>
                  </Animated.View>
                  <Animated.View style={[styles.loaderContainer, pulseAnimatedStyle]}>
                    <ActivityIndicator size={60} color="#F3F4F6" />
                  </Animated.View>
                </View>
              </LinearGradient>
            )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  };
  
  export default PreviewScreen;
  
  const styles = StyleSheet.create({
    safeContainer: {
      flex: 1,
      backgroundColor: '#000',
    },
    keyboardContainer: {
      flex: 1,
    },
    webView: {
      flex: 1,
    },
   container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: height * 0.15,
  },
  content: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 30,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    width: width * 0.9,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#F3F4F6',
    textAlign: 'center',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#BFDBFE',
    marginTop: 10,
    textAlign: 'center',
  },
  loaderContainer: {
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
  },
  });
