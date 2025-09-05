import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(30);

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  useEffect(() => {
    contentOpacity.value = withTiming(1, {
      duration: 1200,
      easing: Easing.out(Easing.ease),
    });
    contentTranslateY.value = withTiming(0, {
      duration: 1200,
      easing: Easing.out(Easing.ease),
    });
  }, [contentOpacity, contentTranslateY]);

  const buttonScale = useSharedValue(1);
  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handlePressIn = () => {
    buttonScale.value = withTiming(0.95, { duration: 200 });
  };

  const handlePressOut = () => {
    buttonScale.value = withTiming(1, { duration: 200 });
  };

  return (
    <LinearGradient
      colors={['#2563EB', '#93C5FD']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <Animated.View style={[styles.content, contentAnimatedStyle]}>
        <MaterialIcons name="account-balance-wallet" size={80} color="#F3F4F6" style={styles.icon} />
        <Text style={styles.title}>Your Savings Protector</Text>
        <Text style={styles.description}>
          Your assistant in the financial world!
        </Text>
      </Animated.View>
      <Animated.View style={[styles.buttonContainer, buttonAnimatedStyle]}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Home')}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: height * 0.1,
    paddingHorizontal: 20,
  },
  content: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    padding: 30,
    borderRadius: 20,
    width: width * 0.9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  icon: {
    marginBottom: 20,
  },
  title: {
    fontSize: 40,
    fontWeight: '800',
    color: '#F3F4F6',
    textAlign: 'center',
    letterSpacing: 1.2,
    marginBottom: 15,
  },
  description: {
    fontSize: 20,
    fontWeight: '500',
    color: '#BFDBFE',
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
  },
  button: {
    backgroundColor: 'rgba(59, 130, 246, 0.9)', // Полупрозрачный синий
    paddingVertical: 18,
    paddingHorizontal: 50,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
    width: width * 0.7,
  },
  buttonText: {
    color: '#F3F4F6',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default WelcomeScreen;