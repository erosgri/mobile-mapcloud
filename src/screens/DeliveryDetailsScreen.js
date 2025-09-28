import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
  TextInput,
  Image,
  Dimensions,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import Card from '../components/Card';
import Button from '../components/Button';
import InteractiveMap from '../components/InteractiveMap';

const { width } = Dimensions.get('window');

const DeliveryDetailsScreen = ({ route, navigation }) => {
  const { delivery } = route.params;
  const [currentDelivery, setCurrentDelivery] = useState(delivery);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showFailureModal, setShowFailureModal] = useState(false);
  const [failureReason, setFailureReason] = useState('');
  const [failureObservation, setFailureObservation] = useState('');
  const [failurePhoto, setFailurePhoto] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [signature, setSignature] = useState(null);
  const [rating, setRating] = useState({
    box: 5,
    note: '',
  });
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);
  const [events, setEvents] = useState([
    {
      id: '1',
      type: 'created',
      title: 'Entrega criada',
      description: 'Entrega foi criada no sistema',
      timestamp: '2024-01-28T08:00:00.000Z',
      status: 'completed'
    },
    {
      id: '2',
      type: 'assigned',
      title: 'Atribuída ao entregador',
      description: 'Entrega foi atribuída ao entregador',
      timestamp: '2024-01-28T08:30:00.000Z',
      status: 'completed'
    },
    {
      id: '3',
      type: 'pending',
      title: 'Aguardando início',
      description: 'Aguardando o entregador iniciar a entrega',
      timestamp: '2024-01-28T09:00:00.000Z',
      status: currentDelivery.status === 'pending' ? 'current' : 'completed'
    }
  ]);

  const failureReasons = [
    { id: 'cliente_ausente', label: 'Cliente ausente' },
    { id: 'endereco_incorreto', label: 'Endereço incorreto' },
    { id: 'cliente_recusou', label: 'Cliente recusou a entrega' },
    { id: 'produto_danificado', label: 'Produto danificado' },
    { id: 'documento_insuficiente', label: 'Documento insuficiente' },
    { id: 'horario_inadequado', label: 'Horário inadequado' },
    { id: 'problema_veiculo', label: 'Problema com veículo' },
    { id: 'outro', label: 'Outro motivo' }
  ];

  useEffect(() => {
    // Solicitar permissões para câmera e localização
    (async () => {
      const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
      const locationStatus = await Location.requestForegroundPermissionsAsync();
      
      if (cameraStatus.status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos da permissão para acessar a câmera.');
      }
      
      if (locationStatus.status === 'granted') {
        getCurrentLocation();
      }
    })();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation(location.coords);
    } catch (error) {
      console.error('Erro ao obter localização:', error);
    }
  };

  const openMaps = () => {
    const address = `${currentDelivery.address}, ${currentDelivery.city}`;
    const encodedAddress = encodeURIComponent(address);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
    Linking.openURL(url);
  };

  const callClient = () => {
    const phoneNumber = currentDelivery.phone.replace(/\D/g, '');
    const url = `tel:${phoneNumber}`;
    Linking.openURL(url);
  };

  const handleStatusChange = (newStatus) => {
    const statusMessages = {
      'in_progress': 'Iniciar entrega',
      'completed': 'Concluir entrega',
      'failed': 'Marcar como não entregue',
    };

    if (newStatus === 'failed') {
      setShowFailureModal(true);
      return;
    }

    Alert.alert(
      'Confirmar Ação',
      `Deseja ${statusMessages[newStatus].toLowerCase()}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Confirmar', 
          onPress: () => {
            setCurrentDelivery(prev => ({ ...prev, status: newStatus }));
            
            // Adicionar evento à timeline
            const newEvent = {
              id: Date.now().toString(),
              type: newStatus,
              title: statusMessages[newStatus],
              description: `Entrega ${statusMessages[newStatus].toLowerCase()} em ${new Date().toLocaleString('pt-BR')}`,
              timestamp: new Date().toISOString(),
              status: 'completed'
            };
            
            setEvents(prev => [...prev, newEvent]);
            
            if (newStatus === 'completed') {
              setShowRatingModal(true);
            }
          }
        }
      ]
    );
  };

  const handleTakePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const newPhoto = {
          id: Date.now().toString(),
          uri: result.assets[0].uri,
          timestamp: new Date().toISOString(),
        };
        setPhotos(prev => [...prev, newPhoto]);
        setShowPhotoModal(false);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível capturar a foto.');
    }
  };

  const handleRemovePhoto = (photoId) => {
    setPhotos(prev => prev.filter(photo => photo.id !== photoId));
  };

  const handleTakeFailurePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setFailurePhoto({
          id: Date.now().toString(),
          uri: result.assets[0].uri,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível capturar a foto.');
    }
  };

  const handleRemoveFailurePhoto = () => {
    setFailurePhoto(null);
  };

  const handleConfirmFailure = async () => {
    if (!failureReason) {
      Alert.alert('Atenção', 'Selecione um motivo para a não entrega.');
      return;
    }

    if (!failureObservation.trim()) {
      Alert.alert('Atenção', 'Descreva o motivo da não entrega.');
      return;
    }

    try {
      const timestamp = new Date().toISOString();
      
      // Atualizar status da entrega
      setCurrentDelivery(prev => ({ ...prev, status: 'failed' }));

      // Adicionar evento de falha à timeline
      const failureEvent = {
        id: Date.now().toString(),
        type: 'failed',
        title: 'Entrega não realizada',
        description: `Motivo: ${failureReasons.find(r => r.id === failureReason)?.label}. ${failureObservation}`,
        timestamp: timestamp,
        status: 'completed',
        failureData: {
          reason: failureReason,
          observation: failureObservation,
          photo: failurePhoto
        }
      };
      
      setEvents(prev => [...prev, failureEvent]);

      // EVENTO DE NÃO ENTREGA: Adicionar à fila de sincronização
      await SyncService.addToSyncQueue({
        type: 'delivery_failure',
        data: {
          deliveryId: currentDelivery.id,
          status: 'failed',
          failureReason: failureReason,
          failureObservation: failureObservation,
          failurePhoto: failurePhoto,
          eventType: 'NÃO ENTREGUE',
          timestamp: timestamp
        }
      });

      console.log(`❌ Evento de não entrega adicionado à fila para entrega ${currentDelivery.id}`);

      // Fechar modal e limpar dados
      setShowFailureModal(false);
      setFailureReason('');
      setFailureObservation('');
      setFailurePhoto(null);

      Alert.alert('Sucesso', 'Entrega marcada como não realizada com sucesso.');
    } catch (error) {
      console.error('Erro ao processar falha de entrega:', error);
      Alert.alert('Erro', 'Não foi possível processar a falha de entrega');
    }
  };

  const handleSaveDelivery = async () => {
    // REGRAS DE NEGÓCIO: Validações obrigatórias para entrega concluída
    if (currentDelivery.status === 'completed') {
      const validationErrors = [];

      // 1. 2 fotos obrigatórias
      if (photos.length < 2) {
        validationErrors.push('2 fotos obrigatórias');
      }

      // 2. Assinatura obrigatória
      if (!signature) {
        validationErrors.push('assinatura obrigatória');
      }

      // 3. Avaliação obrigatória
      if (rating.box === 0) {
        validationErrors.push('avaliação obrigatória');
      }

      // Se há erros de validação, mostrar alerta detalhado
      if (validationErrors.length > 0) {
        Alert.alert(
          'Validação Obrigatória',
          `Para concluir a entrega é necessário:\n\n• ${validationErrors.join('\n• ')}\n\n` +
          `Status atual:\n• Fotos: ${photos.length}/2 ${photos.length >= 2 ? '✓' : '❌'}\n` +
          `• Assinatura: ${signature ? '✓ Coletada' : '❌ Não coletada'}\n` +
          `• Avaliação: ${rating.box}/5 ${rating.box > 0 ? '✓' : '❌'}`,
          [
            { text: 'OK' },
            { 
              text: 'Preencher Agora', 
              onPress: () => {
                // Focar na primeira seção com erro
                if (photos.length < 2) {
                  setShowPhotoModal(true);
                } else if (!signature) {
                  setShowSignatureModal(true);
                } else if (rating.box === 0) {
                  setShowRatingModal(true);
                }
              }
            }
          ]
        );
        return;
      }
    }

    // Mostrar resumo da entrega antes de salvar
    const deliverySummary = {
      status: currentDelivery.status,
      photos: photos.length,
      signature: signature ? 'Coletada' : 'Não coletada',
      rating: rating.box,
      notes: deliveryNotes || 'Nenhuma observação'
    };

    Alert.alert(
      'Confirmar Conclusão',
      `Deseja finalizar esta entrega?\n\n` +
      `Status: ${getStatusText(currentDelivery.status)}\n` +
      `Fotos: ${deliverySummary.photos}/2\n` +
      `Assinatura: ${deliverySummary.signature}\n` +
      `Avaliação: ${deliverySummary.rating}/5`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Finalizar',
          onPress: async () => {
            try {
              // REGRAS DE NEGÓCIO: Offline-first com fila de eventos e mídias
              
              // 1. Adicionar evento de conclusão à timeline
              const completionEvent = {
                id: Date.now().toString(),
                type: 'completed',
                title: 'Entrega finalizada',
                description: `Entrega concluída com ${photos.length} fotos, assinatura e avaliação ${rating.box}/5`,
                timestamp: new Date().toISOString(),
                status: 'completed'
              };
              
              setEvents(prev => [...prev, completionEvent]);

              // 2. Preparar dados para sincronização
              const deliveryData = {
                deliveryId: currentDelivery.id,
                status: 'completed',
                photos: photos,
                signature: signature,
                rating: rating,
                notes: deliveryNotes,
                completedAt: new Date().toISOString()
              };

              // 3. Adicionar à fila de sincronização (offline-first)
              await SyncService.addToSyncQueue({
                type: 'delivery_completion',
                data: deliveryData
              });

              // 4. Adicionar fotos à fila de mídias
              for (const photo of photos) {
                await SyncService.addToSyncQueue({
                  type: 'delivery_photo',
                  data: {
                    deliveryId: currentDelivery.id,
                    photoId: photo.id,
                    photoUri: photo.uri,
                    timestamp: photo.timestamp
                  }
                });
              }

              // 5. Adicionar assinatura à fila
              if (signature) {
                await SyncService.addToSyncQueue({
                  type: 'delivery_signature',
                  data: {
                    deliveryId: currentDelivery.id,
                    signature: signature,
                    timestamp: new Date().toISOString()
                  }
                });
              }

              // 6. Adicionar avaliação à fila
              await SyncService.addToSyncQueue({
                type: 'delivery_rating',
                data: {
                  deliveryId: currentDelivery.id,
                  rating: rating,
                  timestamp: new Date().toISOString()
                }
              });

              // 7. Mostrar status de processamento
              Alert.alert(
                'Entrega Processada',
                'Dados salvos localmente e adicionados à fila de sincronização.\n\n' +
                'Os dados serão enviados ao servidor quando a conexão estiver disponível.\n\n' +
                'IMPORTANTE: Os dados só serão removidos do dispositivo após confirmação do servidor.',
                [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack()
                  }
                ]
              );

            } catch (error) {
              console.error('Erro ao processar entrega:', error);
              Alert.alert('Erro', 'Não foi possível processar a entrega. Tente novamente.');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FF9800';
      case 'in_progress': return '#2196F3';
      case 'completed': return '#4CAF50';
      case 'failed': return '#f44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'in_progress': return 'Em Andamento';
      case 'completed': return 'Concluída';
      case 'failed': return 'Não Entregue';
      default: return 'Desconhecido';
    }
  };

  const renderActionButtons = () => {
    if (currentDelivery.status === 'pending') {
      return (
        <Button
          title="Iniciar Entrega"
          onPress={() => handleStatusChange('in_progress')}
          variant="primary"
          style={styles.actionButton}
        />
      );
    }

    if (currentDelivery.status === 'in_progress') {
      return (
        <View style={styles.actionButtonsContainer}>
          <Button
            title="Concluir"
            onPress={() => handleStatusChange('completed')}
            variant="success"
            style={[styles.actionButton, styles.halfButton]}
          />
          <Button
            title="Não Entregue"
            onPress={() => handleStatusChange('failed')}
            variant="danger"
            style={[styles.actionButton, styles.halfButton]}
          />
        </View>
      );
    }

    return null;
  };

  const renderPhotos = () => (
    <Card style={styles.section}>
      <View style={styles.photosHeader}>
        <View>
          <Text style={styles.sectionTitle}>Fotos da Entrega</Text>
          <Text style={styles.sectionSubtitle}>
            {photos.length}/2 fotos capturadas {photos.length >= 2 ? '✓' : '⚠️'}
          </Text>
        </View>
        {photos.length < 2 && (
          <TouchableOpacity
            style={styles.addPhotoHeaderButton}
            onPress={() => setShowPhotoModal(true)}
          >
            <Ionicons name="camera" size={20} color="#fff" />
            <Text style={styles.addPhotoHeaderText}>Capturar</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.photosContainer}>
        {photos.map((photo, index) => (
          <View key={photo.id} style={styles.photoContainer}>
            <Image source={{ uri: photo.uri }} style={styles.photo} />
            <View style={styles.photoOverlay}>
              <Text style={styles.photoNumber}>{index + 1}</Text>
            </View>
            <TouchableOpacity
              style={styles.removePhotoButton}
              onPress={() => handleRemovePhoto(photo.id)}
            >
              <Ionicons name="close-circle" size={24} color="#f44336" />
            </TouchableOpacity>
          </View>
        ))}
        
        {photos.length < 2 && (
          <TouchableOpacity
            style={[styles.addPhotoButton, photos.length === 0 && styles.addPhotoButtonPrimary]}
            onPress={() => setShowPhotoModal(true)}
          >
            <Ionicons 
              name="camera-outline" 
              size={photos.length === 0 ? 24 : 20} 
              color={photos.length === 0 ? "#fff" : "#2196F3"} 
            />
            <Text style={[styles.addPhotoText, photos.length === 0 && styles.addPhotoTextPrimary]}>
              {photos.length === 0 ? 'Primeira Foto' : 'Adicionar'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {photos.length > 0 && (
        <View style={styles.photoInstructions}>
          <Ionicons name="information-circle-outline" size={16} color="#666" />
          <Text style={styles.photoInstructionsText}>
            {photos.length === 1 ? 'Capture mais uma foto para concluir' : 'Fotos capturadas com sucesso!'}
          </Text>
        </View>
      )}
    </Card>
  );

  const renderSignature = () => (
    <Card style={styles.section}>
      <View style={styles.signatureHeader}>
        <View>
          <Text style={styles.sectionTitle}>Assinatura do Cliente</Text>
          <Text style={styles.sectionSubtitle}>
            {signature ? '✓ Assinatura coletada' : '⚠️ Assinatura pendente'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.signatureActionButton, signature ? styles.signatureActionButtonSecondary : styles.signatureActionButtonPrimary]}
          onPress={() => setShowSignatureModal(true)}
        >
          <Ionicons 
            name={signature ? "create-outline" : "pencil"} 
            size={20} 
            color="#fff" 
          />
          <Text style={styles.signatureActionText}>
            {signature ? 'Alterar' : 'Coletar'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {signature ? (
        <View style={styles.signaturePreview}>
          <View style={styles.signaturePreviewContainer}>
            <Ionicons name="checkmark-circle" size={32} color="#4CAF50" />
            <Text style={styles.signaturePreviewText}>Assinatura coletada com sucesso!</Text>
          </View>
        </View>
      ) : (
        <View style={styles.signaturePlaceholder}>
          <Ionicons name="create-outline" size={48} color="#ccc" />
          <Text style={styles.signaturePlaceholderText}>
            Toque em "Coletar" para capturar a assinatura do cliente
          </Text>
        </View>
      )}
    </Card>
  );

  const renderRating = () => (
    <Card style={styles.section}>
      <View style={styles.ratingHeader}>
        <View>
          <Text style={styles.sectionTitle}>Avaliação da Entrega</Text>
          <Text style={styles.sectionSubtitle}>
            {rating.box > 0 ? `✓ Avaliação: ${rating.box}/5` : '⚠️ Avaliação pendente'}
          </Text>
        </View>
        {rating.box === 0 && (
          <TouchableOpacity
            style={styles.ratingActionButton}
            onPress={() => setShowRatingModal(true)}
          >
            <Ionicons name="star" size={20} color="#fff" />
            <Text style={styles.ratingActionText}>Avaliar</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.ratingContainer}>
        <Text style={styles.ratingLabel}>Avalie a qualidade da entrega:</Text>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => setRating(prev => ({ ...prev, box: star }))}
              style={styles.starButton}
            >
              <Ionicons
                name={star <= rating.box ? 'star' : 'star-outline'}
                size={36}
                color={star <= rating.box ? "#FFD700" : "#ddd"}
              />
            </TouchableOpacity>
          ))}
        </View>
        
        {rating.box > 0 && (
          <View style={styles.ratingFeedback}>
            <Text style={styles.ratingFeedbackText}>
              {rating.box === 1 && "Muito ruim"}
              {rating.box === 2 && "Ruim"}
              {rating.box === 3 && "Regular"}
              {rating.box === 4 && "Bom"}
              {rating.box === 5 && "Excelente"}
            </Text>
          </View>
        )}
        
        <TextInput
          style={styles.notesInput}
          placeholder="Adicione observações sobre a entrega (opcional)..."
          value={rating.note}
          onChangeText={(text) => setRating(prev => ({ ...prev, note: text }))}
          multiline
          numberOfLines={3}
        />
      </View>
    </Card>
  );

  const renderMap = () => (
    <Card style={styles.section}>
      <InteractiveMap
        deliveryAddress={currentDelivery.address}
        deliveryCity={currentDelivery.city}
        clientName={currentDelivery.clientName}
        onNavigatePress={openMaps}
      />
    </Card>
  );

  const renderEvents = () => (
    <Card style={styles.section}>
      <Text style={styles.sectionTitle}>Timeline de Eventos</Text>
      <Text style={styles.sectionSubtitle}>
        Histórico de ações da entrega
      </Text>
      
      <View style={styles.eventsContainer}>
        {events.map((event, index) => (
          <View key={event.id} style={styles.eventItem}>
            <View style={styles.eventIconContainer}>
              <View style={[
                styles.eventIcon,
                { backgroundColor: getEventColor(event.status) }
              ]}>
                <Ionicons 
                  name={getEventIcon(event.type)} 
                  size={20} 
                  color="#fff" 
                />
              </View>
              {index < events.length - 1 && (
                <View style={styles.eventLine} />
              )}
            </View>
            
            <View style={styles.eventContent}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventDescription}>{event.description}</Text>
              <Text style={styles.eventTime}>
                {new Date(event.timestamp).toLocaleString('pt-BR')}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );

  const getEventColor = (status) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'current': return '#2196F3';
      case 'pending': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'created': return 'add-circle';
      case 'assigned': return 'person-add';
      case 'pending': return 'time';
      case 'in_progress': return 'play-circle';
      case 'completed': return 'checkmark-circle';
      case 'failed': return 'close-circle';
      default: return 'ellipse';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header da entrega */}
        <Card style={styles.headerCard}>
          <View style={styles.headerContent}>
            <View style={styles.clientInfo}>
              <Text style={styles.clientName}>{currentDelivery.clientName}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(currentDelivery.status) }]}>
                <Text style={styles.statusText}>{getStatusText(currentDelivery.status)}</Text>
              </View>
            </View>
            <Text style={styles.deliveryValue}>R$ {currentDelivery.value.toFixed(2)}</Text>
          </View>
        </Card>

        {/* Informações de contato */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Informações de Contato</Text>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color="#666" />
            <View style={styles.infoContent}>
              <Text style={styles.infoText}>{currentDelivery.address}</Text>
              <Text style={styles.infoSubtext}>{currentDelivery.city}</Text>
            </View>
            <TouchableOpacity onPress={openMaps} style={styles.actionIconButton}>
              <Ionicons name="navigate-outline" size={24} color="#2196F3" />
            </TouchableOpacity>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color="#666" />
            <Text style={styles.infoText}>{currentDelivery.phone}</Text>
            <TouchableOpacity onPress={callClient} style={styles.actionIconButton}>
              <Ionicons name="call" size={24} color="#4CAF50" />
            </TouchableOpacity>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color="#666" />
            <Text style={styles.infoText}>Previsão: {currentDelivery.estimatedTime}</Text>
          </View>
          {currentDelivery.notes && (
            <View style={styles.infoRow}>
              <Ionicons name="information-circle-outline" size={20} color="#666" />
              <Text style={styles.infoText}>{currentDelivery.notes}</Text>
            </View>
          )}
        </Card>

        {/* Mapa */}
        {renderMap()}

        {/* Timeline de Eventos */}
        {renderEvents()}

        {/* Fotos */}
        {renderPhotos()}

        {/* Assinatura */}
        {renderSignature()}

        {/* Avaliação */}
        {currentDelivery.status === 'completed' && renderRating()}

        {/* Observações da entrega */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Observações da Entrega</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Adicione observações sobre a entrega..."
            value={deliveryNotes}
            onChangeText={setDeliveryNotes}
            multiline
            numberOfLines={4}
          />
        </Card>

        {/* Resumo de Conclusão */}
        {currentDelivery.status === 'completed' && (
          <Card style={styles.completionSummary}>
            <Text style={styles.completionTitle}>Resumo da Conclusão</Text>
            <View style={styles.completionItems}>
              <View style={styles.completionItem}>
                <Ionicons 
                  name={photos.length >= 2 ? "checkmark-circle" : "close-circle"} 
                  size={20} 
                  color={photos.length >= 2 ? "#4CAF50" : "#f44336"} 
                />
                <Text style={[styles.completionText, { color: photos.length >= 2 ? "#4CAF50" : "#f44336" }]}>
                  Fotos: {photos.length}/2 {photos.length >= 2 ? '✓' : '⚠️'}
                </Text>
              </View>
              <View style={styles.completionItem}>
                <Ionicons 
                  name={signature ? "checkmark-circle" : "close-circle"} 
                  size={20} 
                  color={signature ? "#4CAF50" : "#f44336"} 
                />
                <Text style={[styles.completionText, { color: signature ? "#4CAF50" : "#f44336" }]}>
                  Assinatura: {signature ? 'Coletada ✓' : 'Pendente ⚠️'}
                </Text>
              </View>
              <View style={styles.completionItem}>
                <Ionicons 
                  name={rating.box > 0 ? "checkmark-circle" : "close-circle"} 
                  size={20} 
                  color={rating.box > 0 ? "#4CAF50" : "#f44336"} 
                />
                <Text style={[styles.completionText, { color: rating.box > 0 ? "#4CAF50" : "#f44336" }]}>
                  Avaliação: {rating.box > 0 ? `${rating.box}/5 ✓` : 'Pendente ⚠️'}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Botões de ação */}
        {renderActionButtons()}

        {/* Botão de salvar */}
        {(currentDelivery.status === 'completed' || currentDelivery.status === 'failed') && (
          <Button
            title="Finalizar Entrega"
            onPress={handleSaveDelivery}
            variant="primary"
            style={styles.saveButton}
          />
        )}
      </ScrollView>

      {/* Modal de Fotos */}
      <Modal
        visible={showPhotoModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPhotoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Capturar Foto</Text>
            <Button
              title="Tirar Foto"
              onPress={handleTakePhoto}
              variant="primary"
              style={styles.modalButton}
            />
            <Button
              title="Cancelar"
              onPress={() => setShowPhotoModal(false)}
              variant="outline"
              style={styles.modalButton}
            />
          </View>
        </View>
      </Modal>

      {/* Modal de Assinatura */}
      <Modal
        visible={showSignatureModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSignatureModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Coletar Assinatura</Text>
            <View style={styles.signaturePlaceholder}>
              <Ionicons name="create-outline" size={48} color="#ccc" />
              <Text style={styles.signaturePlaceholderText}>
                Área de assinatura (implementar com react-native-signature-canvas)
              </Text>
            </View>
            <Button
              title="Confirmar Assinatura"
              onPress={() => {
                setSignature('signature_data_here');
                setShowSignatureModal(false);
              }}
              variant="primary"
              style={styles.modalButton}
            />
            <Button
              title="Cancelar"
              onPress={() => setShowSignatureModal(false)}
              variant="outline"
              style={styles.modalButton}
            />
          </View>
        </View>
      </Modal>

      {/* Modal de Falha da Entrega */}
      <Modal
        visible={showFailureModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFailureModal(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.modalScrollContent}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Motivo da Não Entrega</Text>
              
              {/* Seleção do motivo */}
              <View style={styles.failureSection}>
                <Text style={styles.failureLabel}>Motivo da falha:</Text>
                <View style={styles.reasonsContainer}>
                  {failureReasons.map((reason) => (
                    <TouchableOpacity
                      key={reason.id}
                      style={[
                        styles.reasonButton,
                        failureReason === reason.id && styles.reasonButtonSelected
                      ]}
                      onPress={() => setFailureReason(reason.id)}
                    >
                      <Text style={[
                        styles.reasonText,
                        failureReason === reason.id && styles.reasonTextSelected
                      ]}>
                        {reason.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Observações */}
              <View style={styles.failureSection}>
                <Text style={styles.failureLabel}>Observações (obrigatório):</Text>
                <TextInput
                  style={styles.failureTextInput}
                  placeholder="Descreva detalhadamente o motivo da não entrega..."
                  value={failureObservation}
                  onChangeText={setFailureObservation}
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* Foto opcional */}
              <View style={styles.failureSection}>
                <Text style={styles.failureLabel}>Foto (opcional):</Text>
                {failurePhoto ? (
                  <View style={styles.failurePhotoContainer}>
                    <Image source={{ uri: failurePhoto.uri }} style={styles.failurePhoto} />
                    <TouchableOpacity
                      style={styles.removeFailurePhotoButton}
                      onPress={handleRemoveFailurePhoto}
                    >
                      <Ionicons name="close-circle" size={24} color="#f44336" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.addFailurePhotoButton}
                    onPress={handleTakeFailurePhoto}
                  >
                    <Ionicons name="camera-outline" size={32} color="#2196F3" />
                    <Text style={styles.addFailurePhotoText}>Capturar Foto</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Botões */}
              <Button
                title="Confirmar Falha"
                onPress={handleConfirmFailure}
                variant="danger"
                style={styles.modalButton}
              />
              <Button
                title="Cancelar"
                onPress={() => setShowFailureModal(false)}
                variant="outline"
                style={styles.modalButton}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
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
  headerCard: {
    marginBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 14, // Aumentado de 12 para 14
    paddingVertical: 8, // Aumentado de 6 para 8
    borderRadius: 16,
    alignSelf: 'flex-start',
    minHeight: 32, // Altura mínima para touch
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  deliveryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  infoSubtext: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    marginTop: 2,
  },
  photosContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  photoContainer: {
    position: 'relative',
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  addPhotoButton: {
    width: 100,
    height: 100,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoText: {
    marginTop: 4,
    fontSize: 10,
    color: '#2196F3',
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  signatureContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  signatureText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  changeSignatureButton: {
    padding: 8,
  },
  changeSignatureText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '600',
  },
  signatureButton: {
    alignSelf: 'flex-start',
  },
  ratingContainer: {
    marginTop: 16,
  },
  ratingLabel: {
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    textAlignVertical: 'top',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    marginBottom: 10,
  },
  halfButton: {
    flex: 1,
  },
  saveButton: {
    marginTop: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButton: {
    marginBottom: 10,
  },
  signaturePlaceholder: {
    height: 200,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  signaturePlaceholderText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  actionIconButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  mapPlaceholderText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  mapAddressText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  eventsContainer: {
    marginTop: 16,
  },
  eventItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  eventIconContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  eventIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventLine: {
    width: 2,
    height: 40,
    backgroundColor: '#e0e0e0',
    marginTop: 8,
  },
  eventContent: {
    flex: 1,
    paddingTop: 4,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  eventDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  eventTime: {
    fontSize: 12,
    color: '#999',
  },
  photosHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addPhotoHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 4,
  },
  addPhotoHeaderText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  photoOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  photoNumber: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  addPhotoButtonPrimary: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  addPhotoTextPrimary: {
    color: '#fff',
    fontWeight: '600',
  },
  photoInstructions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    gap: 8,
  },
  photoInstructionsText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  signatureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  signatureActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 4,
  },
  signatureActionButtonPrimary: {
    backgroundColor: '#4CAF50',
  },
  signatureActionButtonSecondary: {
    backgroundColor: '#2196F3',
  },
  signatureActionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  signaturePreview: {
    marginTop: 16,
  },
  signaturePreviewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    gap: 12,
  },
  signaturePreviewText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  ratingActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF9800',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 4,
  },
  ratingActionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  starButton: {
    padding: 4,
  },
  ratingFeedback: {
    marginTop: 8,
    alignItems: 'center',
  },
  ratingFeedbackText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  completionSummary: {
    backgroundColor: '#f8f9fa',
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  completionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  completionItems: {
    gap: 8,
  },
  completionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  completionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  failureSection: {
    marginBottom: 20,
  },
  failureLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  reasonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reasonButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  reasonButtonSelected: {
    backgroundColor: '#f44336',
    borderColor: '#f44336',
  },
  reasonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  reasonTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  failureTextInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    textAlignVertical: 'top',
    minHeight: 100,
  },
  failurePhotoContainer: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  failurePhoto: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  removeFailurePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  addFailurePhotoButton: {
    width: 120,
    height: 120,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addFailurePhotoText: {
    marginTop: 8,
    fontSize: 12,
    color: '#2196F3',
    textAlign: 'center',
  },
});

export default DeliveryDetailsScreen;
