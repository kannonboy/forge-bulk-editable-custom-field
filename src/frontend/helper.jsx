import React, { useState, useCallback, useEffect } from 'react';
import ForgeReconciler, { Select, Stack, Box, Heading, SectionMessage, Button, Label, RequiredAsterisk, CodeBlock, Text } from '@forge/react';
import { view, requestJira } from '@forge/bridge';

const Edit = () => {
  const [inputValue, setInputValue] = useState('');
  const [savedValue, setSavedValue] = useState('');
  const [context, setContext] = useState(null);

  useEffect(() => {
    view.getContext().then((ctx) => {
      setContext(ctx);
    });
  }, []);

  // Generate a random secret key for this field value
  const generateSecretKey = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const onSubmit = useCallback(async () => {
    console.log('context:', context);
    console.log('inputValue:', inputValue);
    try {
      if (!context || !inputValue) {
        console.error('Missing context or inputValue');
        return;
      }

      // Generate a random secret key
      const updateKey = generateSecretKey();
      
      // Create the field value object with the secret key
      const fieldValueObject = { value: inputValue, updateKey };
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

      console.log("fieldValueObject:", fieldValueObject);
      // Submit the field value object
      setSavedValue(JSON.stringify(fieldValueObject, null, 2));
    } catch (e) {
      console.error(e);
    }
  }, [view, inputValue, context]);

  const selectOptions = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' }
  ];

  const handleOnChange = useCallback((e) => {
    setInputValue(e.value);
    setSavedValue('');
  }, []);

  return (
    <Stack space='space.200'>
      <Text>This form helps you generate valid field values for use in bulk editing operations.</Text>
      <SectionMessage appearance="warning">This form must be used when updating Forge custom fields or your bulk update will be rejected.</SectionMessage>
      <Box>
        <Label labelFor='select'>Select a value:<RequiredAsterisk /></Label>
        <Select id="select" appearance="default" options={selectOptions} onChange={handleOnChange} />
      </Box>
      <Box>
        <Button appearance="primary" onClick={onSubmit} disabled={!inputValue}>Generate field value</Button>
      </Box>
      { savedValue && ( 
        <Stack space='space.200'>
          <CodeBlock language="json" showLineNumbers={false} text={savedValue} /> 
          <SectionMessage appearance='success'>Copy the value above into the relevant field in the Bulk Edit or Bulk Transition screen.</SectionMessage>
        </Stack>
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <Edit />
  </React.StrictMode>
);
