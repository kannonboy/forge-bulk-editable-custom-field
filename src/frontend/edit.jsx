import React, { useState, useCallback, useEffect } from 'react';
import ForgeReconciler, { Select } from '@forge/react';
import { CustomFieldEdit } from '@forge/react/jira';
import { view, requestJira } from '@forge/bridge';

const Edit = () => {
  const [value, setValue] = useState('');
  const [context, setContext] = useState(null);

  useEffect(() => {
    view.getContext().then((ctx) => {
      setContext(ctx);
      // If there's an existing value, extract the actual value from the signed object
      if (ctx.extension.fieldValue && ctx.extension.fieldValue.value) {
        setValue(ctx.extension.fieldValue.value);
      }
    });
  }, []);

  // Generate a random secret key for this field value
  const generateSecretKey = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const onSubmit = useCallback(async () => {
    try {
      if (!context || !value) {
        console.error('Missing context or value');
        return;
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

      // Submit the field value object
      await view.submit(fieldValueObject);
    } catch (e) {
      console.error(e);
    }
  }, [view, value, context]);

  const selectOptions = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' }
  ];

  const handleOnChange = useCallback((e) => {
    setValue(e.value);
  }, []);

  return (
    <CustomFieldEdit onSubmit={onSubmit} hideActionButtons>
      <Select appearance="default" options={selectOptions} onChange={handleOnChange} />
    </CustomFieldEdit>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <Edit />
  </React.StrictMode>
);
