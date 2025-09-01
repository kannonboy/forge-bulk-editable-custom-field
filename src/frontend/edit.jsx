import React, { useState, useCallback, useEffect } from 'react';
import ForgeReconciler, { Select } from '@forge/react';
import { CustomFieldEdit } from '@forge/react/jira';
import { view } from '@forge/bridge';
import { signFieldValue, SELECT_OPTIONS } from './utils';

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

  const onSubmit = useCallback(async () => {
    try {
      const fieldValueObject = await signFieldValue(value, context);
      // Submit the field value object
      await view.submit(fieldValueObject);
    } catch (e) {
      console.error(e);
    }
  }, [value, context]);

  const handleOnChange = useCallback((e) => {
    setValue(e.value);
  }, []);

  return (
    <CustomFieldEdit onSubmit={onSubmit} hideActionButtons>
      <Select appearance="default" options={SELECT_OPTIONS} onChange={handleOnChange} />
    </CustomFieldEdit>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <Edit />
  </React.StrictMode>
);
