import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useFinance } from '../utils/FinanceContext';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const HomeScreen = ({ navigation }) => {
  const { transactions, balance, deleteTransaction } = useFinance();

  const income = transactions
    .filter(transaction => transaction.type === 'income')
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const expenses = transactions
    .filter(transaction => transaction.type === 'expense')
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const renderRightActions = (id) => (
    <TouchableOpacity
      style={styles.deleteButton}
      onPress={() => handleDelete(id)}
    >
      <MaterialIcons name="delete" size={20} color="#FFF" />
    </TouchableOpacity>
  );

  const handleDelete = (id) => {
    deleteTransaction(id);
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No transactions yet. Add one now!</Text>
    </View>
  );

  // Анимация для кнопки заметок
  const noteButtonScale = useSharedValue(1);
  const noteButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: noteButtonScale.value }],
  }));

  const handlePressIn = () => {
    noteButtonScale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    noteButtonScale.value = withSpring(1);
  };

  return (
    <LinearGradient
      colors={['#1E3A8A', '#3B82F6']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Часы */}
        <View style={styles.clockContainer}>
          <MaterialIcons name="access-time" size={28} color="#FFFFFF" />
          <Text style={styles.clockText}>{time.toLocaleTimeString()}</Text>
        </View>

        {/* Баланс и доходы/расходы */}
        <View style={styles.balanceContainer}>
          <View style={styles.balanceCard}>
            <Text style={styles.balanceTitle}>Current Balance</Text>
            <Text style={styles.balanceText}>${balance.toFixed(2)}</Text>
          </View>
          <View style={styles.balanceDetails}>
            <TouchableOpacity
              style={styles.balanceCard}
              onPress={() => navigation.navigate('Transaction', { types: 'income' })}
            >
              <Text style={styles.balanceTitle}>Total Earned</Text>
              <Text style={styles.incomeText}>+${income.toFixed(2)}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.balanceCard}
              onPress={() => navigation.navigate('Transaction', { types: 'expense' })}
            >
              <Text style={styles.balanceTitle}>Total Spent</Text>
              <Text style={styles.expenseText}>-${expenses.toFixed(2)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Список транзакций */}
        <FlatList
          showsVerticalScrollIndicator={false}
          data={transactions}
          renderItem={({ item }) => (
            <Swipeable renderRightActions={() => renderRightActions(item.id)}>
              <View style={[
                styles.transactionItem,
                item.type === 'income' ? styles.incomeBackground : styles.expenseBackground,
              ]}>
                <View style={styles.transactionContent}>
                  <Text style={styles.transactionText}>{item.description}</Text>
                  <Text style={styles.transactionAmount}>
                    {item.type === 'income' ? '+' : '-'}${item.amount.toFixed(2)}
                  </Text>
                </View>
                <Text style={styles.transactionDate}>
                  {new Date(item.date).toLocaleDateString()}
                </Text>
              </View>
            </Swipeable>
          )}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.transactionList}
          ListEmptyComponent={renderEmptyList}
        />

        {/* Кнопка заметок */}
        <Animated.View style={[styles.notesButtonContainer, noteButtonAnimatedStyle]}>
          <TouchableOpacity
            style={styles.notesButton}
            onPress={() => navigation.navigate('Notes')}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
          >
            <MaterialIcons name="note-add" size={24} color="#FFFFFF" />
            <Text style={styles.notesButtonText}>Add Note</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    padding: 16,
  },
  clockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1E3A8A',
    padding: 12,
    marginBottom: 20,
  },
  clockText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E3A8A',
    marginLeft: 10,
  },
  balanceContainer: {
    marginBottom: 20,
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E3A8A',
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  balanceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
    marginBottom: 8,
  },
  balanceText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  balanceDetails: {
    flexDirection: 'column',
    gap: 12,
  },
  incomeText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#15803D',
  },
  expenseText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#B91C1C',
  },
  transactionList: {
    paddingBottom: 80,
  },
  transactionItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginBottom: 8,
  },
  incomeBackground: {
    backgroundColor: '#DCFCE7',
  },
  expenseBackground: {
    backgroundColor: '#FEE2E2',
  },
  transactionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E3A8A',
    flex: 1,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  transactionDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  notesButtonContainer: {
    alignSelf: 'center',
    marginTop: 16,
  },
  notesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E3A8A',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  notesButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  deleteButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
    backgroundColor: '#B91C1C',
    marginVertical: 4,
    marginRight: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

export default HomeScreen;