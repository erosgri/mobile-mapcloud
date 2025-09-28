import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import SyncQueue from '../components/SyncQueue';

const SyncQueueScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <SyncQueue />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});

export default SyncQueueScreen;
