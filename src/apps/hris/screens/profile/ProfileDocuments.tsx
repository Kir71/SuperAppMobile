// Documents.tsx
import React, { useState } from 'react';
import { Ionicons } from "@expo/vector-icons";
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

type Document = {
  id: string;
  type: string;
  docNo: string;
  fileName: string;
  uploadedDate: string;
};

const Documents = () => {
  const [documents, setDocuments] = useState<Document[]>([
    { 
        id: '1', 
        type: 'Passport', 
        docNo: 'P123456', 
        fileName: 'passport.pdf', 
        uploadedDate: '2025-11-20' 
    },
    { 
        id: '2', 
        type: 'License', 
        docNo: 'L987654', 
        fileName: 'license.pdf', 
        uploadedDate: '2025-11-21' 
    },
    { 
        id: '3', 
        type: 'ID Card', 
        docNo: 'ID112233', 
        fileName: 'idcard.pdf', 
        uploadedDate: '2025-11-22' 
    },
  ]);

  const navigation = useNavigation();
  const handleView = (item: Document) => {
    console.log('View document:', item.fileName);
    // Implement your view logic here
  };

  const handleDelete = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  const renderItem = ({ item }: { item: Document }) => (
    <View style={styles.row}>
      <Text style={[styles.cell, { flex: 2 }]}>{item.type}</Text>
      <Text style={[styles.cell, { flex: 2 }]}>{item.docNo}</Text>
      <Text style={[styles.cell, { flex: 3 }]}>{item.fileName}</Text>
      <Text style={[styles.cell, { flex: 2 }]}>{item.uploadedDate}</Text>
      <View style={[styles.cell, { flex: 2, flexDirection: 'row' }]}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => handleView(item)}>
          <Text style={styles.actionText}>View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#F87171' }]} onPress={() => handleDelete(item.id)}>
          <Text style={styles.actionText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (

     <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      
      {/* FIXED: Header sits at TOP */}
      <View style={styles.topHeader}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('ProfileMain' as never)}
        >
          <Ionicons name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>

        <Text style={styles.headerTitleTop}>Documents</Text>

        <View style={styles.backButton} />
      </View>
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.row, styles.header]}>
        <Text style={[styles.cell, { flex: 2, fontWeight: 'bold' }]}>Type of Docs</Text>
        <Text style={[styles.cell, { flex: 2, fontWeight: 'bold' }]}>Document No.</Text>
        <Text style={[styles.cell, { flex: 3, fontWeight: 'bold' }]}>File Name</Text>
        <Text style={[styles.cell, { flex: 2, fontWeight: 'bold' }]}>Uploaded Date</Text>
        <Text style={[styles.cell, { flex: 2, fontWeight: 'bold' }]}>Actions</Text>
      </View>

      {/* List */}
      <FlatList
        data={documents}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
   </SafeAreaView>
  );
};

export default Documents;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    alignItems: 'center',
  },
  cell: {
    fontSize: 14,
    color: '#111827',
    paddingHorizontal: 4,
  },
  header: {
    backgroundColor: '#F3F4F6',
  },
  actionBtn: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginRight: 6,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  topHeader: {
    backgroundColor: "#1E3A8A",
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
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

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
});
