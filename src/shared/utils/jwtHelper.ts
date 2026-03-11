import { jwtDecode } from 'jwt-decode';

export interface JWTPayload {
  userId?: string;
  username?: string;
  email?: string;
  role?: string;
  sessionId?: string;
  exp?: number; // Token expiration timestamp
  iat?: number; // Token issued at timestamp
}

//Decode JWT token and extract payload
export const decodeToken = (token: string): JWTPayload | null => {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    //console.log(' Token decoded successfully');
    return decoded;
  } catch (error) {
    //console.error(' Failed to decode token:', error);
    return null;
  }
};

//Check if token is expired
export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    
    if (!decoded.exp) {
      //console.log(' Token has no expiration date');
      return false; // No expiration in token
    }
    
    // exp is in seconds, Date.now() is in milliseconds
    const currentTime = Date.now() / 1000;
    const isExpired = decoded.exp < currentTime;
    
    if (isExpired) {
    } else {
      const expiresIn = decoded.exp - currentTime;
      //console.log(`Token is valid. Expires in ${Math.floor(expiresIn / 60)} minutes`);
    }
    
    return isExpired;
  } catch (error) {
    //console.error('Error checking token expiration:', error);
    return true; 
  }
};

//Get expiration date from token
export const getTokenExpiration = (token: string): Date | null => {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    
    if (!decoded.exp) {
      return null;
    }
    
    return new Date(decoded.exp * 1000);
  } catch (error) {
    return null;
  }
};