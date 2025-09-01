import React, { useState, useCallback, useEffect } from 'react';
import ForgeReconciler, { Select, Stack, Box, SectionMessage, Button, Label, RequiredAsterisk, CodeBlock, Text } from '@forge/react';
import { view } from '@forge/bridge';
import { signFieldValue, SELECT_OPTIONS } from './utils';

const Edit = () => {
  const [inputValue, setInputValue] = useState('');
  const [savedValue, setSavedValue] = useState('');
  const [context, setContext] = useState(null);

  useEffect(() => {
    view.getContext().then((ctx) => {
      setContext(ctx);
    });
  }, []);

  const onSubmit = useCallback(async () => {
    console.log('context:', context);
    console.log('inputValue:', inputValue);
    try {
      const fieldValueObject = await signFieldValue(inputValue, context);
      console.log("fieldValueObject:", fieldValueObject);
      // Set the saved value for display
      setSavedValue(JSON.stringify(fieldValueObject, null, 2));
    } catch (e) {
      console.error(e);
    }
  }, [inputValue, context]);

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
        <Select id="select" appearance="default" options={SELECT_OPTIONS} onChange={handleOnChange} />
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
