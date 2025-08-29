import React, { useState, useCallback, useEffect } from 'react';
import ForgeReconciler, { Select } from '@forge/react';
import { CustomFieldEdit } from '@forge/react/jira';
import { view } from '@forge/bridge';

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

  // Simple hash function for demonstration (in production, use a proper crypto library)
  const simpleHash = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16).padStart(8, '0');
  };

  const generateSignature = (fieldValue, issueKey, secretKey) => {
    const input = fieldValue + secretKey + issueKey;
    // Using a simple hash for demo - in production, use crypto.sha256
    return simpleHash(input).substring(0, 40);
  };

  const onSubmit = useCallback(async () => {
    try {
      if (!context || !value) {
        console.error('Missing context or value');
        return;
      }

      const secretKey = "YOUR_SECRET_KEY"; // In production, this should be securely managed
      const issueKey = context.extension.issue.key;
      
      const signedValue = {
        value: value,
        signature: generateSignature(value, issueKey, secretKey)
      };

      await view.submit(signedValue);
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
