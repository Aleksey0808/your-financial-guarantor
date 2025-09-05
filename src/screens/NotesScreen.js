import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const NotesScreen = () => {
  const [notes, setNotes] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [editNoteId, setEditNoteId] = useState(null);
  const [editNoteContent, setEditNoteContent] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const loadNotes = async () => {
      try {
        const storedNotes = await AsyncStorage.getItem('notes');
        if (storedNotes) setNotes(JSON.parse(storedNotes));
      } catch (error) {
        console.error('Error loading notes:', error);
      }
    };
    loadNotes();
  }, []);

  const saveNotes = async (newNotes) => {
    try {
      await AsyncStorage.setItem('notes', JSON.stringify(newNotes));
      setNotes(newNotes);
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const addNote = () => {
    if (!noteInput.trim()) {
      Alert.alert('Error', 'Note cannot be empty.');
      return;
    }
    const newNotes = [...notes, { id: Date.now(), content: noteInput }];
    setNoteInput('');
    saveNotes(newNotes);
  };

  const deleteNote = (id) => {
    const newNotes = notes.filter(note => note.id !== id);
    saveNotes(newNotes);
  };

  const startEditNote = (id, content) => {
    setEditNoteId(id);
    setEditNoteContent(content);
    setModalVisible(true);
  };

  const saveEditedNote = () => {
    if (!editNoteContent.trim()) {
      Alert.alert('Error', 'Note cannot be empty.');
      return;
    }
    const newNotes = notes.map(note =>
      note.id === editNoteId ? { ...note, content: editNoteContent } : note
    );
    saveNotes(newNotes);
    setModalVisible(false);
    setEditNoteId(null);
    setEditNoteContent('');
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No notes yet. Add one now!</Text>
    </View>
  );

  // Анимация для кнопки добавления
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
      colors={['#1E3A8A', '#60A5FA']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Notes</Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Enter your note here..."
          placeholderTextColor="#6B7280"
          value={noteInput}
          onChangeText={setNoteInput}
        />

        <Animated.View style={[styles.addButtonContainer, animatedStyle]}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={addNote}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
          >
            <MaterialIcons name="note-add" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add Note</Text>
          </TouchableOpacity>
        </Animated.View>

        <FlatList
          showsVerticalScrollIndicator={false}
          data={notes}
          renderItem={({ item }) => (
            <View style={styles.noteItem}>
              <Text style={styles.noteText}>{item.content}</Text>
              <View style={styles.noteActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => startEditNote(item.id, item.content)}
                >
                  <MaterialIcons name="edit" size={18} color="#1E3A8A" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteNote(item.id)}
                >
                  <MaterialIcons name="delete" size={18} color="#B91C1C" />
                </TouchableOpacity>
              </View>
            </View>
          )}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.noteList}
          ListEmptyComponent={renderEmptyList}
        />

        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit Note</Text>
              <TextInput
                style={styles.modalInput}
                value={editNoteContent}
                onChangeText={setEditNoteContent}
                placeholder="Edit your note..."
                placeholderTextColor="#6B7280"
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={saveEditedNote}
                >
                  <Text style={styles.modalButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    borderColor: '#1E3A8A',
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E3A8A',
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E3A8A',
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: '#1E3A8A',
  },
  addButtonContainer: {
    alignSelf: 'center',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    width: 180,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  noteList: {
    paddingBottom: 80,
  },
  noteItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E3A8A',
    flex: 1,
  },
  noteActions: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    padding: 6,
  },
  deleteButton: {
    padding: 6,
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E3A8A',
    padding: 16,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E3A8A',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1E3A8A',
    padding: 10,
    marginBottom: 12,
    fontSize: 16,
    color: '#1E3A8A',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    backgroundColor: '#6B7280',
    borderWidth: 1,
    borderColor: '#1E3A8A',
    marginHorizontal: 6,
  },
  saveButton: {
    backgroundColor: '#1E3A8A',
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default NotesScreen;