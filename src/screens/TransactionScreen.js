import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useFinance } from '../utils/FinanceContext';
import { MaterialIcons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const TransactionScreen = ({ navigation, route }) => {
  const { addTransaction, editTransaction } = useFinance();
  const { types, item } = route.params;
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [type, setType] = useState(types === 'income');

  useEffect(() => {
    if (types === 'edit' && item) {
      setAmount(item.amount.toString());
      setDescription(item.description);
      setSelectedDate(item.date);
      setType(item.type === 'income');
    }
  }, [types, item]);

  const handleAddTransaction = () => {
    if (!amount || isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Please provide a description for the transaction.');
      return;
    }
    if (!selectedDate) {
      Alert.alert('Error', 'Please select a date for the transaction.');
      return;
    }
    const transactionType = type ? 'income' : 'expense';
    if (types === 'edit' && item) {
      editTransaction(item.id, {
        type: transactionType,
        amount: parseFloat(amount),
        description,
        date: selectedDate,
      });
    } else {
      addTransaction(transactionType, parseFloat(amount), description, selectedDate);
    }
    setAmount('');
    setDescription('');
    setSelectedDate('');
    setType(true);
    navigation.navigate('Home');
  };

  // Анимация для кнопки
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <LinearGradient
      colors={['#1E40AF', '#3B82F6']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>
            {types === 'edit' ? 'Edit Transaction' : 'Add Transaction'}
          </Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Enter amount"
          placeholderTextColor="#6B7280"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        <TextInput
          style={styles.input}
          placeholder="Enter description"
          placeholderTextColor="#6B7280"
          value={description}
          onChangeText={setDescription}
        />

        <View style={styles.calendarContainer}>
          <Calendar
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={{
              [selectedDate]: { selected: true, selectedColor: '#1E40AF' },
            }}
            theme={{
              backgroundColor: '#FFFFFF',
              calendarBackground: '#FFFFFF',
              textSectionTitleColor: '#1E40AF',
              selectedDayBackgroundColor: '#1E40AF',
              selectedDayTextColor: '#FFFFFF',
              todayTextColor: '#3B82F6',
              dayTextColor: '#1E40AF',
              textDisabledColor: '#D1D5DB',
              arrowColor: '#1E40AF',
              monthTextColor: '#1E40AF',
              textDayFontWeight: '500',
              textMonthFontWeight: '600',
              textDayHeaderFontWeight: '600',
            }}
            style={styles.calendar}
          />
        </View>

        <Text style={styles.selectedDateText}>
          Selected Date: {selectedDate || 'None'}
        </Text>

        <View style={styles.switchContainer}>
          <Text style={[styles.switchLabel, type && styles.activeLabel]}>Income</Text>
          <Switch
            value={type}
            onValueChange={setType}
            trackColor={{ false: '#B91C1C', true: '#15803D' }}
            thumbColor="#FFFFFF"
            ios_backgroundColor="#B91C1C"
            style={styles.switch}
          />
          <Text style={[styles.switchLabel, !type && styles.activeLabel]}>Expense</Text>
        </View>

        <Animated.View style={[styles.addButtonContainer, animatedStyle]}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddTransaction}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
          >
            <MaterialIcons name="attach-money" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>
              {types === 'edit' ? 'Save Changes' : 'Add Transaction'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  titleContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E40AF',
    padding: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E40AF',
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E40AF',
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: '#1E40AF',
  },
  calendarContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E40AF',
    marginBottom: 12,
  },
  calendar: {
    padding: 8,
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E40AF',
    padding: 12,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E40AF',
    marginHorizontal: 12,
  },
  activeLabel: {
    fontWeight: '700',
    color: '#1E40AF',
  },
  switch: {
    transform: [{ scale: 1 }],
  },
  addButtonContainer: {
    alignSelf: 'center',
    marginTop: 'auto',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E40AF',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    width: 200,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default TransactionScreen;