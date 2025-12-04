import React, { useState,useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
import { useProfileStore } from '../../../store/profileStores';
import { useAuthStore } from '../../../store/authstores';
import { useLeaveStore, API_BASE_URL } from '../../../store/leaveStore';
import { useDirectoryStore } from '../../../store/directoryStores';
import { useNavigation } from '@react-navigation/native';
import { useRoute, RouteProp } from "@react-navigation/native";
import { Leave } from '../../../store/leaveStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../../../shared/navigation/StackNavigator';
import { MainTabParamList } from '../../../../../shared/navigation/MainTabNavigator';

// interface RequestLeaveFormProps {
//   onClose: () => void;
// }

const RequestLeaveForm: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [leaveType, setLeaveType] = useState('');
  const [showLeaveTypeDropdown, setLeaveTypeDropdown] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [address, setAddress] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentPicker, setCurrentPicker] = useState<'start' | 'end' | null>(null);
  const [leaveDuration, setLeaveDuration] = useState('Full Day');

  
  const [backupPerson, setBackupPerson] = useState("");
  const [showBackupDropdown, setShowBackupDropdown] = useState(false);
  const [backupList, setBackupList] = useState<{ id: number; name: string }[]>([]);

  const [approver, setApprover] = useState("");
  const [attachment, setAttachment] = useState<any>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  const { user } = useAuthStore();
  const { employee, getCurrentYearBalance,fetchProfile } = useProfileStore();
  const { submitLeave, submitting, fetchLeaves } = useLeaveStore();

  const { employees, fetchEmployees } = useDirectoryStore();

  type RequestLeaveRouteParams = {
    leave?: Leave;
  };
  const route = useRoute<RouteProp<{ params: RequestLeaveRouteParams }, 'params'>>();
  const leave = route.params?.leave || null;

  const leaves = useLeaveStore(state => state.leaves);
  const latestLeave = leaves?.[0];

  const currentYearBalance = getCurrentYearBalance();
  const leaveTypesFromAPI = currentYearBalance?.balances_array || [];

  const apiLeaveTypes = leaveTypesFromAPI.map((item) => ({
    id: item.leave_type_id,
    name: item.leave_type_name,
    code: item.leave_type_code,
    balance: item.balance_days,
  }));

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (employees.length > 0) {
      setBackupList(
        employees.map((emp) => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
        }))
      );
    }
  }, [employees]);

  const calculateDays = () => {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

    const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        
        // Check file size (max 5MB)
        const maxSize = 5 * 1024 * 1024;
        if (file.size && file.size > maxSize) {
          Alert.alert('File Too Large', 'Please select a file smaller than 5MB');
          return;
        }

        setAttachment(file);
        Alert.alert('Success', `File "${file.name}" selected successfully!`);
      }
    } catch (err) {
      console.error('Error picking document:', err);
      Alert.alert('Error', 'Failed to pick document. Please try again.');
    }
  };


  const removeAttachment = () => {
    Alert.alert(
      'Remove Attachment',
      'Are you sure you want to remove this file?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => setAttachment(null),
        },
      ]
    );
  };


  const uploadAttachment = async (leaveApplicationId: number): Promise<string | null> => {
    if (!attachment) return null;

    try {
      setUploadingFile(true);
      const token = useAuthStore.getState().token;

      const formData = new FormData();
      formData.append('file', {
        uri: attachment.uri,
        name: attachment.name,
        type: attachment.mimeType || attachment.type || 'application/octet-stream',
      } as any);

      const response = await fetch(
        `${API_BASE_URL}/hr/leave-applications/${leaveApplicationId}/upload-attachment`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'File upload failed');
      }

      return data.data?.attachment_url || null;
    } catch (error: any) {
      console.error('File upload error:', error);
      Alert.alert('Upload Warning', 'Leave submitted but file upload failed. You can attach it later.');
      return null;
    } finally {
      setUploadingFile(false);
    }
  };

  const resetForm = () => {
    setLeaveType('');
    setStartDate(new Date());
    setEndDate(new Date());
    setReason('');
    setAddress('');
    //setBackupPerson('');
    setLeaveDuration('Full Day');
    setAttachment(null);
  };

  const handleSubmit = async () => {
    if (!leaveType) {
      Alert.alert('Validation Error', 'Please select a leave type');
      return;
    }
    if (!reason.trim()) {
      Alert.alert('Validation Error', 'Please provide a reason for leave');
      return;
    }
    // if (!backupPerson) {
    //   Alert.alert('Validation Error', 'Please select a backup person');
    //   return;
    // }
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
        employee_id: user?.userId,
        leave_type_id: selectedLeaveType.id,
        leave_type_code: selectedLeaveType.code,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        leave_duration: leaveDuration,
        reason: reason.trim(),
      };

      if (address.trim()) {
        payload.leave_address = address.trim();
      }

      if (selectedBackup?.id) {
        payload.backup_person_id = selectedBackup.id;
      }

      const token = useAuthStore.getState().token;

      if (!token) {
        Alert.alert('Error', 'You are not logged in. Please login again.');
        return;
      }

      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      };

      const response = await fetch(`${API_BASE_URL}/hr/leave-applications`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
      });

      const rawText = await response.text();
      let data;

      try {
        data = JSON.parse(rawText);
      } catch (e) {
        console.error('Failed to parse JSON:', rawText.substring(0, 200));
        throw new Error(`Server returned invalid response (Status ${response.status})`);
      }

      if (!response.ok) {
        throw new Error(data.message || 'Leave submission failed');
      }

      // Upload attachment if exists
      if (attachment && data.data?.id) {
        await uploadAttachment(data.data.id);
      }

      // Refresh leave list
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
            
              navigation.navigate('MainTabs', {
                screen: 'Leave' 
              });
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

  // Get file size in readable format
  const getFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  // Get file icon based on type
  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return 'document-text';
    if (mimeType.includes('image')) return 'image';
    if (mimeType.includes('word')) return 'document';
    return 'document-attach';
  };

  const handleClose = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleClose}>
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
            onPress={() => setLeaveTypeDropdown(!showLeaveTypeDropdown)}
          >
            <Text style={styles.dropdownButtonText}>
              {leaveType || 'Select Leave Type'}
            </Text>
            <Ionicons name={showLeaveTypeDropdown ? 'chevron-up' : 'chevron-down'} size={20} color="#333" />
          </TouchableOpacity>
          {showLeaveTypeDropdown && (
            <ScrollView style={styles.dropdownList} nestedScrollEnabled={true}>
              {apiLeaveTypes.map((leave) => (
                <TouchableOpacity
                  key={leave.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setLeaveType(leave.name);
                    setLeaveTypeDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>
                    {leave.name} ({leave.code}) 
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Start & End Date */}
        <View style={styles.rowContainer}>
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

        {showCalendar && (
            <Modal transparent animationType="fade">
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <DateTimePicker
                    value={currentPicker === 'start' ? startDate : endDate}
                    mode="date"
                    display={Platform.OS === 'android' ? 'calendar' : 'inline'}
                    minimumDate={
                      currentPicker === 'end' 
                        ? (() => {
                            const minDate = new Date(startDate);
                            minDate.setHours(0, 0, 0, 0);
                            return minDate;
                          })()
                        : new Date()
                    }
                    onChange={(event, selected) => {
                      if (event.type === "set" && selected) {
                        if (currentPicker === 'start') {
                          setStartDate(selected);
                          // If new start date is after end date, update end date
                          if (selected > endDate) {
                            setEndDate(selected);
                          }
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
        {/* <View style={styles.daysContainer}>
          <Text style={styles.daysLabel}>Total Days:</Text>
          <Text style={styles.daysValue}>{calculateDays()}</Text>
        </View> */}

        <View style={styles.daysCard}>
          <View style={styles.daysLeft}>
            <Text style={styles.daysLabel}>Total Days:</Text>
          </View>

          <View style={styles.daysRight}>
            <Text style={styles.daysValue}>{calculateDays()}</Text>
          </View>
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

        {/* Backup Person */}
        {/* <View style={styles.section}>
          <Text style={styles.label}>Backup Person </Text>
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
            <ScrollView style={styles.dropdownList}>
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
            </ScrollView>
          )}
        </View> */}

        {/* Approver */}
        <View style={styles.section}>
          <Text style={styles.label}>1st Approver</Text>
          <TextInput
            style={[styles.input, { backgroundColor: "#f2f2f2", color: "#555" }]}
            value={employee?.basicInfo?.manager_name || "No Manager Assigned"}
            editable={false}
            selectTextOnFocus={false}
          />
        </View>

        {/* <View style={styles.section}>
          <Text style={styles.label}>2nd Approver</Text>
          <TextInput
            style={[styles.input, { backgroundColor: "#f2f2f2", color: "#555" }]}
            value={leave?.approval_details?.next_approvers?.[1]?.approver_name || "No Manager Assigned"}
            editable={false}
            selectTextOnFocus={false}
          />
        </View> */}

           {/* Attachment */}
        <View style={styles.section}>
          <Text style={styles.label}>Attachment (Optional)</Text>
          
          {!attachment ? (
            <View style={styles.attachmentContainer}>
              <TouchableOpacity
                style={styles.uploadButton}
                onPress={pickDocument}
              >
                <Ionicons name="cloud-upload-outline" size={32} color="#007AFF" />
                <Text style={styles.uploadText}>
                  Tap to browse files
                </Text>
                <Text style={styles.uploadSubText}>
                  PDF, Images, Word (Max 5MB)
                </Text>
              </TouchableOpacity>
              {/* 
              <View style={styles.orDivider}>
                <View style={styles.dividerLine} />
                <Text style={styles.orText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity
                style={styles.cameraButton}
                onPress={takePhoto}
              >
                <Ionicons name="camera-outline" size={24} color="#fff" />
                <Text style={styles.cameraButtonText}>Take Photo</Text>
              </TouchableOpacity> */}
            </View>
          ) : (
            <View style={styles.filePreview}>
              <View style={styles.fileInfo}>
                <Ionicons
                  name={getFileIcon(attachment.mimeType || attachment.type || '')}
                  size={40}
                  color="#007AFF"
                />
                <View style={styles.fileDetails}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {attachment.name}
                  </Text>
                  <Text style={styles.fileSize}>
                    {getFileSize(attachment.size || 0)}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={removeAttachment}
              >
                <Ionicons name="close-circle" size={24} color="#F44336" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, (submitting || uploadingFile) && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitting || uploadingFile}
        >
          {(submitting || uploadingFile) ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitButtonText}>
                {uploadingFile ? 'Uploading...' : 'Submitting...'}
              </Text>
            </>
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
  // daysContainer: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   justifyContent: 'space-between',
  //   backgroundColor: '#f0f8ff',
  //   padding: 15,
  //   borderRadius: 10,
  //   marginBottom: 20,
  // },
  // daysLabel: {
  //   fontSize: 16,
  //   fontWeight: '600',
  //   color: '#333',
  // },
  // daysValue: {
  //   fontSize: 24,
  //   fontWeight: 'bold',
  //   color: '#007AFF',
  // },

  daysCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2,      
    shadowColor: '#000',  
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },

  daysLeft: {
    flex: 1,
  },

  daysRight: {
    minWidth: 120,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#f0f8ff',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF20', // light border
  },

  daysLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffff',
  },

  daysValue: {
    fontSize: 20,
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
  attachmentContainer: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 15,
  },
  uploadButton: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 10,
  },
  uploadSubText: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  orDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 15,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  orText: {
    marginHorizontal: 10,
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  cameraButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  cameraButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  filePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 15,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 12,
    color: '#999',
  },
  removeButton: {
    padding: 5,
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