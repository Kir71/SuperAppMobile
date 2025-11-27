// Documents.tsx
import React, { useState, useEffect } from 'react';
import { Ionicons } from "@expo/vector-icons";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert,Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useProfileStore } from '../../store/profileStores';
import type { Document } from '../../store/profileStores';

// Define Document type based on your API structure


const Documents = () => {
  const navigation = useNavigation();
  const { employee, loading, error, fetchProfile } = useProfileStore();
  
  // Get documents from profile store
  const documents = employee?.documents || [];

  useEffect(() => {
    // Fetch profile data if not already loaded
    if (!employee) {
      fetchProfile();
    }
  }, []);

  const handleView = (item: Document) => {
    console.log('View document:', item.file_name);
    console.log('Document URL:', item.document_url);
    
    if (item.document_url) {
      // You can implement navigation to a document viewer or open URL
      Alert.alert(
        'View Document',
        `Opening: ${item.document_url}`,
        [
          { text: 'Cancel', style: 'cancel' },
          // { 
          //   text: 'Open', 
          //   onPress: () => {
          //     // Implement your document viewing logic here
          //     // For example: Linking.openURL(item.file_url)
          //     console.log('Opening URL:', item.document_url);
          //   }
          // }
          { 
            text: 'Open', 
            onPress: async () => {
              try {
                // 👇 OPENING THE DOCUMENT URL
                console.log('Opening URL:', item.document_url);
                await Linking.openURL(item.document_url);
              } catch (error) {
                Alert.alert('Error', 'Unable to open document');
                console.error('Error opening document:', error);
              }
            }
          }
        ]
      );
    } else {
      Alert.alert('Error', 'Document URL not available');
    }
  };


  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-MY', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  };

   const getDocumentIcon = (docType: string) => {
    const type = docType?.toUpperCase() || '';
    if (type.includes('PASSPORT')) return 'airplane-outline';
    if (type.includes('LICENSE') || type.includes('LICENCE')) return 'card-outline';
    if (type.includes('ID') || type.includes('IDENTITY') || type.includes('IC')) return 'person-outline';
    if (type.includes('CERTIFICATE') || type.includes('CERT')) return 'ribbon-outline';
    if (type.includes('CONTRACT') || type.includes('EMPLOYMENT')) return 'document-text-outline';
    if (type.includes('MEDICAL')) return 'medical-outline';
    if (type.includes('EDUCATION')) return 'school-outline';
    return 'document-outline';
  };

  const getDocumentColor = (docType: string) => {
    const type = docType?.toUpperCase() || '';
    if (type.includes('PASSPORT')) return '#3B82F6';
    if (type.includes('LICENSE') || type.includes('LICENCE')) return '#10B981';
    if (type.includes('ID') || type.includes('IDENTITY') || type.includes('IC')) return '#8B5CF6';
    if (type.includes('CERTIFICATE') || type.includes('CERT')) return '#F59E0B';
    if (type.includes('CONTRACT') || type.includes('EMPLOYMENT')) return '#EF4444';
    if (type.includes('MEDICAL')) return '#EC4899';
    if (type.includes('EDUCATION')) return '#06B6D4';
    return '#6B7280';
  };

  const formatDocumentType = (docType: string) => {
    // Convert EMPLOYMENT_CONTRACT to "Employment Contract"
    return docType
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const renderItem = ({ item }: { item: Document }) => {
    const iconName = getDocumentIcon(item.document_type || '');
    const iconColor = getDocumentColor(item.document_type || '');
    const formattedType = formatDocumentType(item.document_type || 'Document');
    
    return (
      <View style={styles.card}>
        {/* Header Row */}
        <View style={styles.cardHeader}>
          <View style={styles.typeContainer}>
            <View style={[styles.iconContainer, { backgroundColor: iconColor + '15' }]}>
              <Ionicons name={iconName as any} size={24} color={iconColor} />
            </View>
            <View style={styles.typeInfo}>
              <Text style={styles.documentType}>{item.document_type || 'Document'}</Text>
              <Text style={styles.documentNo}>No: {item.document_no || '-'}</Text>
            </View>
          </View>
        </View>

        {/* File Name Row */}
        <View style={styles.fileNameContainer}>
          <Ionicons name="document-text-outline" size={16} color="#6B7280" />
          <Text style={styles.fileName} numberOfLines={2}>{item.file_name}</Text>
        </View>

         {/* File Info
        <View style={styles.fileInfoContainer}>
          <View style={styles.fileInfoChip}>
            <Ionicons name="code-outline" size={12} color="#6B7280" />
            <Text style={styles.fileInfoText}>{item.file_type.toUpperCase()}</Text>
          </View>
          <View style={styles.fileInfoChip}>
            <Ionicons name="download-outline" size={12} color="#6B7280" />
            <Text style={styles.fileInfoText}>
              {(parseInt(item.file_size) / 1024).toFixed(2)} KB
            </Text>
          </View>
          {item.expiry_date && (
            <View style={styles.fileInfoChip}>
              <Ionicons name="time-outline" size={12} color="#F59E0B" />
              <Text style={styles.fileInfoText}>
                Expires: {formatDate(item.expiry_date)}
              </Text>
            </View>
          )}
        </View> */}

        {/* Footer Row */}
        <View style={styles.cardFooter}>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
            <Text style={styles.dateText}>
              {formatDate(item.uploaded_at || item.created_at)}
            </Text>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]} 
              onPress={() => handleView(item)}
            >
              <Ionicons name="eye-outline" size={16} color="#fff" />
              <Text style={styles.actionText}>View</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="folder-open-outline" size={80} color="#D1D5DB" />
      <Text style={styles.emptyText}>No documents found</Text>
      <Text style={styles.emptySubtext}>Your uploaded documents will appear here</Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      {/* Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('ProfileMain' as never)}
        >
          <Ionicons name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>

        <Text style={styles.headerTitleTop}>My Documents</Text>

        <View style={styles.backButton} />
      </View>

      {/* Loading State */}
      {loading && documents.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E3A8A" />
          <Text style={styles.loadingText}>Loading documents...</Text>
        </View>
      ) : error ? (
        /* Error State */
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => fetchProfile()}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* Documents List */
        <View style={styles.container}>
          {/* Document Count */}
          {documents.length > 0 && (
            <View style={styles.countContainer}>
              <Ionicons name="documents-outline" size={20} color="#6B7280" />
              <Text style={styles.countText}>
                {documents.length} document{documents.length !== 1 ? 's' : ''} found
              </Text>
            </View>
          )}

          {/* List */}
          <FlatList
            data={documents}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
            ListEmptyComponent={renderEmpty}
            contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

export default Documents;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  topHeader: {
    backgroundColor: "#1E3A8A",
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  backButton: { 
    width: 40, 
    height: 40, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  headerTitleTop: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: '#ffff' 
  },
  countContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 8,
  },
  countText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeInfo: {
    flex: 1,
  },
  documentType: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  documentNo: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  fileNameContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 12,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
    lineHeight: 20,
  },

  fileInfoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  fileInfoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  fileInfoText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  actionText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
});