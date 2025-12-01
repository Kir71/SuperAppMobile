import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker'; 
import { useProfileStore } from '../../../store/profileStores';
import { useAuthStore } from '../../../store/authstores';
import { useLeaveStore, LeaveFormPayload, API_BASE_URL } from '../../../store/leaveStore';

interface RequestLeaveFormProps {
  onClose: () => void;
}

const RequestLeaveForm: React.FC<RequestLeaveFormProps> = ({ onClose }) => {
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [address, setAddress] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentPicker, setCurrentPicker] = useState<'start' | 'end' | null>(null); 
  const [leaveDuration, setLeaveDuration] = useState('Full Day');
  const [showDropdown, setShowDropdown] = useState(false);
  const [backupPerson, setBackupPerson] = useState('');
  const [showBackupDropdown, setShowBackupDropdown] = useState(false);
  const [approver, setApprover] = useState("John Doe");
  const [attachment, setAttachment] = useState<any>(null); 

  const { user } = useAuthStore();
  const { employee, getCurrentYearBalance } = useProfileStore();
  const { submitLeave, submitting, fetchLeaves } = useLeaveStore();

  const currentYearBalance = getCurrentYearBalance();
  const leaveTypesFromAPI = currentYearBalance?.balances_array || [];

  const apiLeaveTypes = leaveTypesFromAPI.map((item) => ({
    id: item.leave_type_id,
    name: item.leave_type_name,
    code: item.leave_type_code,
    balance: item.balance_days,
  }));

  // TODO: Replace with actual employee list from API
  const backupList = [
    { id: 1, name: 'Aiman' },
    { id: 2, name: 'Farah' },
    { id: 3, name: 'Syafiq' },
    { id: 4, name: 'Lily' },
  ];

  const calculateDays = () => {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const resetForm = () => {
    setLeaveType('');
    setStartDate(new Date());
    setEndDate(new Date());
    setReason('');
    setAddress('');
    setBackupPerson('');
    setLeaveDuration('Full Day');
    setAttachment(null);
  };

  const handleSubmit = async () => {
    // Validation
    if (!leaveType) {
      Alert.alert('Validation Error', 'Please select a leave type');
      return;
    }
    if (!reason.trim()) {
      Alert.alert('Validation Error', 'Please provide a reason for leave');
      return;
    }
    if (!backupPerson) {
      Alert.alert('Validation Error', 'Please select a backup person');
      return;
    }
    if (endDate < startDate) {
      Alert.alert('Validation Error', 'End date cannot be before start date');
      return;
    }

    try {
      const selectedLeaveType = apiLeaveTypes.find((l) => l.name === leaveType);
      const selectedBackup = backupList.find((p) => p.name === backupPerson);

      if (!selectedLeaveType) {
        Alert.alert('Error', 'Invalid leave type selected');
        return;
      }

      const payload: any = {
          employee_id:  user?.userId,   // <-- REQUIRED
          leave_type_id: selectedLeaveType.id,
          leave_type_code: selectedLeaveType.code,              // <-- if backend expects code
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          leave_duration: leaveDuration,
          reason: reason.trim(),
        };

      // Only add optional fields if they have values
      if (address.trim()) {
        payload.leave_address = address.trim();
      }
      
      if (selectedBackup?.id) {
        payload.backup_person_id = selectedBackup.id;
      }
      // console.log('Submitting leave request:', payload);

      // get token from authStores
      const token = useAuthStore.getState().token;
      
    
      
      if (!token) {
        Alert.alert('Error', 'You are not logged in. Please login again.');
        return;
      }
      
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      };
      
      //console.log('🔑 Headers being sent:', headers);
      
      const testResponse = await fetch(`${API_BASE_URL}/hr/leave-applications`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
      });

      const rawText = await testResponse.text();

      // Try to parse as JSON
      let data;
      try {
        data = JSON.parse(rawText);
        //console.log('✅ Successfully parsed JSON:', data);
      } catch (e) {
        console.error('❌ Failed to parse JSON. Server returned:', rawText.substring(0, 200));
        throw new Error(`Server returned invalid response (Status ${testResponse.status}): ${rawText.substring(0, 100)}`);
      }

      if (!testResponse.ok) {
        throw new Error(data.message || 'Leave submission failed');
      }

      // If successful, refresh leave list
      if (user?.userId) {
        await fetchLeaves(parseInt(user.userId, 10));
      }

      Alert.alert(
        'Success', 
        'Leave request submitted successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              resetForm();
              onClose();
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('Leave submission error:', error);
      Alert.alert(
        'Submission Failed', 
        error.message || 'Failed to submit leave request. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Request Leave</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.formContainer}>
        {/* Leave Type Dropdown */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Type *</Text>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowDropdown(!showDropdown)}
          >
            <Text style={styles.dropdownButtonText}>
              {leaveType || 'Select Leave Type'}
            </Text>
            <Ionicons name={showDropdown ? 'chevron-up' : 'chevron-down'} size={20} color="#333" />
          </TouchableOpacity>
          {showDropdown && (
            <ScrollView style={styles.dropdownList} nestedScrollEnabled={true}>
              {apiLeaveTypes.map((leave) => (
                <TouchableOpacity
                  key={leave.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setLeaveType(leave.name);
                    setShowDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>
                    {leave.name} ({leave.code}) - {leave.balance} days left
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Start & End Date */}
        <View style={styles.rowContainer}>
          {/* START DATE */}
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Start Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => {
                setCurrentPicker('start');
                setShowCalendar(true);
              }}
            >
              <Ionicons name="calendar-outline" size={20} color="#007AFF" />
              <Text style={styles.dateText}>{startDate.toLocaleDateString()}</Text>
            </TouchableOpacity>
          </View>

          <View style={{ width: 15 }} />

          {/* END DATE */}
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>End Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => {
                setCurrentPicker('end');
                setShowCalendar(true);
              }}
            >
              <Ionicons name="calendar-outline" size={20} color="#007AFF" />
              <Text style={styles.dateText}>{endDate.toLocaleDateString()}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* POP-UP DATE PICKER */}
        {showCalendar && (
          <Modal transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <DateTimePicker
                  value={currentPicker === 'start' ? startDate : endDate}
                  mode="date"
                  display={Platform.OS === 'android' ? 'calendar' : 'inline'} 
                  minimumDate={currentPicker === 'end' ? startDate : undefined}
                  onChange={(event, selected) => {
                    if (event.type === "set" && selected) {
                      if (currentPicker === 'start') {
                        setStartDate(selected);
                        if (selected > endDate) setEndDate(selected);
                      } else {
                        setEndDate(selected);
                      }
                    }
                    setShowCalendar(false);
                  }}
                />
              </View>
            </View>
          </Modal>
        )}

        {/* Total Days */}
        <View style={styles.daysContainer}>
          <Text style={styles.daysLabel}>Total Days:</Text>
          <Text style={styles.daysValue}>{calculateDays()}</Text>
        </View>

        {/* Leave Duration */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Duration *</Text>
          <View style={styles.durationRow}>
            {['Full Day', 'Half Day A.M', 'Half Day P.M'].map((d) => (
              <TouchableOpacity
                key={d}
                style={[
                  styles.durationChip,
                  leaveDuration === d && styles.durationChipSelected,
                ]}
                onPress={() => setLeaveDuration(d)}
              >
                <Text
                  style={[
                    styles.durationChipText,
                    leaveDuration === d && styles.durationChipTextSelected,
                  ]}
                >
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Reason */}
        <View style={styles.section}>
          <Text style={styles.label}>Reason for Leave *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Please provide a reason..."
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Leave Address */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Address (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your address during leave"
            value={address}
            onChangeText={setAddress}
          />
        </View>

        {/* Backup Person Dropdown */}
        <View style={styles.section}>
          <Text style={styles.label}>Backup Person *</Text>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowBackupDropdown(!showBackupDropdown)}
          >
            <Text style={styles.dropdownButtonText}>
              {backupPerson || 'Select Backup Person'}
            </Text>
            <Ionicons 
              name={showBackupDropdown ? 'chevron-up' : 'chevron-down'} 
              size={20} 
              color="#333" 
            />
          </TouchableOpacity>
          {showBackupDropdown && (
            <View style={styles.dropdownList}>
              {backupList.map((person) => (
                <TouchableOpacity
                  key={person.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setBackupPerson(person.name);
                    setShowBackupDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{person.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Approver (Display Only) */}
        <View style={styles.section}>
          <Text style={styles.label}>Approver</Text>
          <TextInput
            style={[styles.input, { backgroundColor: "#f2f2f2", color: "#555" }]}
            value={approver}
            editable={false}           // 🔒 NON-EDITABLE
            selectTextOnFocus={false}  // Prevent selecting text
          />
        </View>

        

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <Text style={styles.submitButtonText}>Submitting...</Text>
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
              <Text style={styles.submitButtonText}>Submit Request</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E3A8A',
    padding: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffff',
  },
  formContainer: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  durationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  durationChip: {
    flex: 1,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 10,
    backgroundColor: "#f2f2f2",
    alignItems: "center",
  },
  durationChipSelected: {
    backgroundColor: "#007AFF",
  },
  durationChipText: {
    color: "#333",
    fontSize: 14,
    fontWeight: "500",
  },
  durationChipTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  dropdownButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 15,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownList: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    marginTop: 8,
    overflow: "hidden",
    maxHeight: 200,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  daysLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  daysValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 12,
    width: '90%',
  },

  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  textArea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    minHeight: 100,
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 30,
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RequestLeaveForm;