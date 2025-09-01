import { requestJira } from '@forge/bridge';

/**
 * Generate a random secret key for field values
 * @returns {string} A random secret key
 */
export const generateSecretKey = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

/**
 * Store a field value object as a user property and return the object
 * @param {string} value - The field value
 * @param {Object} context - The view context containing accountId
 * @returns {Promise<Object>} The field value object with updateKey
 */
export const signFieldValue = async (value, context) => {
  if (!context || !value) {
    throw new Error('Missing context or value');
  }

  // Generate a random secret key
  const updateKey = generateSecretKey();
  
  // Create the field value object with the secret key
  const fieldValueObject = { value, updateKey };
  const propertyKey = `updateKey.${updateKey}`;

  // Store the field value object as a user entity property using the secret key
  const response = await requestJira(`/rest/api/3/user/properties/${propertyKey}?accountId=${context.accountId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(fieldValueObject)
  });

  if (!response.ok) {
    throw new Error(`Failed to store field value: ${response.statusText}`);
  }

  return fieldValueObject;
};

/**
 * Common select options for the field
 */
export const SELECT_OPTIONS = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' }
];
