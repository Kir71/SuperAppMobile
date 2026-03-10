export const getPermissionStore = () => {
  return require('./permissionStore').usePermissionStore.getState();
};

export const getAuthStore = () => {
  return require('./authstores').useAuthStore.getState();
};