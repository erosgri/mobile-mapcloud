import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const SettingsScreen = ({ navigation }) => {
  const [settings, setSettings] = useState({
    notifications: true,
    locationServices: true,
    darkMode: false,
    autoSync: true,
    offlineMode: false,
  });

  const handleToggle = (setting) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: () => console.log('Logout') }
      ]
    );
  };

  const settingsGroups = [
    {
      title: 'Geral',
      items: [
        {
          id: 'notifications',
          title: 'Notificações',
          subtitle: 'Receber notificações do app',
          icon: 'notifications-outline',
          type: 'switch',
        },
        {
          id: 'locationServices',
          title: 'Serviços de Localização',
          subtitle: 'Permitir acesso à localização',
          icon: 'location-outline',
          type: 'switch',
        },
        {
          id: 'darkMode',
          title: 'Modo Escuro',
          subtitle: 'Usar tema escuro',
          icon: 'moon-outline',
          type: 'switch',
        },
      ],
    },
    {
      title: 'Sincronização',
      items: [
        {
          id: 'autoSync',
          title: 'Sincronização Automática',
          subtitle: 'Sincronizar dados automaticamente',
          icon: 'sync-outline',
          type: 'switch',
        },
        {
          id: 'offlineMode',
          title: 'Modo Offline',
          subtitle: 'Usar mapas offline',
          icon: 'cloud-offline-outline',
          type: 'switch',
        },
      ],
    },
    {
      title: 'Conta',
      items: [
        {
          id: 'privacy',
          title: 'Privacidade',
          subtitle: 'Configurações de privacidade',
          icon: 'shield-outline',
          type: 'navigate',
        },
        {
          id: 'security',
          title: 'Segurança',
          subtitle: 'Configurações de segurança',
          icon: 'lock-closed-outline',
          type: 'navigate',
        },
        {
          id: 'backup',
          title: 'Backup',
          subtitle: 'Fazer backup dos dados',
          icon: 'cloud-upload-outline',
          type: 'navigate',
        },
      ],
    },
    {
      title: 'Sobre',
      items: [
        {
          id: 'help',
          title: 'Ajuda',
          subtitle: 'Central de ajuda',
          icon: 'help-circle-outline',
          type: 'navigate',
        },
        {
          id: 'about',
          title: 'Sobre o App',
          subtitle: 'Versão 1.0.0',
          icon: 'information-circle-outline',
          type: 'navigate',
        },
        {
          id: 'feedback',
          title: 'Enviar Feedback',
          subtitle: 'Compartilhar sua opinião',
          icon: 'chatbubble-outline',
          type: 'navigate',
        },
      ],
    },
  ];

  const handleItemPress = (item) => {
    if (item.type === 'navigate') {
      Alert.alert('Em Desenvolvimento', 'Esta funcionalidade será implementada em breve!');
    }
  };

  const renderSettingItem = (item) => {
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.settingItem}
        onPress={() => handleItemPress(item)}
        disabled={item.type === 'switch'}
      >
        <View style={styles.settingContent}>
          <Ionicons
            name={item.icon}
            size={24}
            color="#2196F3"
            style={styles.settingIcon}
          />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>{item.title}</Text>
            <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
          </View>
        </View>
        {item.type === 'switch' ? (
          <Switch
            value={settings[item.id]}
            onValueChange={() => handleToggle(item.id)}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={settings[item.id] ? '#2196F3' : '#f4f3f4'}
          />
        ) : (
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {settingsGroups.map((group, index) => (
          <View key={index} style={styles.settingsGroup}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.groupContainer}>
              {group.items.map(renderSettingItem)}
            </View>
          </View>
        ))}

        <View style={styles.logoutSection}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#fff" />
            <Text style={styles.logoutText}>Sair da Conta</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Mobile MapCloud v1.0.0</Text>
          <Text style={styles.footerText}>© 2024 Todos os direitos reservados</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
  },
  settingsGroup: {
    marginBottom: 30,
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    marginLeft: 5,
  },
  groupContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 15,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  logoutSection: {
    marginTop: 20,
    marginBottom: 30,
  },
  logoutButton: {
    backgroundColor: '#f44336',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
});

export default SettingsScreen;
