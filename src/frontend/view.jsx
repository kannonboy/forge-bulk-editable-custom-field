import React, { useState, useEffect } from 'react';
import ForgeReconciler, {
  Text,
} from "@forge/react";
import { view } from '@forge/bridge';

const View = () => {
  const [fieldValue, setFieldValue] = useState(null);

  useEffect(() => {
    view.getContext().then((context) => { 
      const value = context.extension.fieldValue;
      setFieldValue(value.value);
    });
  }, []);

  return (
    <>
      <Text>{`Hello ${fieldValue || 'world'}!`}</Text>
    </>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <View />
  </React.StrictMode>
);
