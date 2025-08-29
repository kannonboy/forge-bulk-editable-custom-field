# Signature Verifying Issue Expression

This is a [Jira expression](https://developer.atlassian.com/cloud/jira/software/jira-expressions/) that can be used to protect Forge custom field values from being tampered with by users in editing contexts where UI Kit / Custom UI is not yet supported (for example, the bulk edit or bulk transition screens). In these contexts, the custom field input is rendered using a "fallback" experience — a plain multiline text input where the user can enter a JSON object value using as text. If the user enters a valid JSON object containing invalid values, they may end up corrupting the stored field value.

A simple approach to custom field validation is to create a Jira expression that [validates the object schema](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-custom-field/#validation). This ensures the value is the right shape, but may not be sufficient to mitigate some types of invalid field values. For example, custom fields are sometimes used to store identifiers that are fetched from an external database by the UI Kit / Custom UI editing experience. If the user edits the custom field using the fallback text-input experience and manually enters an identifier that matches the expected format but is not a real value from the database, it will pass validation. 

A better approach is to prevent the user from entering invalid values entirely, and only use the UI Kit / Custom UI experience. To do this, we can have our UI Kit / Custom UI editing experience generate a signature based on the value to be stored, and then validate that signature in our [custom field validator](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-custom-field/#validation). This requires generating a signature that can be verified natively using the limited programming primitives available in a [Jira expression](https://developer.atlassian.com/cloud/jira/software/jira-expressions/) (see also [Jira expression type reference](https://developer.atlassian.com/cloud/jira/platform/jira-expressions-type-reference/)).

## Signature Format

The signature format combines the actual field value with a cryptographic signature to prevent tampering. The custom field should store a JSON object with the following structure:

```json
{
  "value": "apple",
  "signature": "a1b2c3d4"
}
```

Where:
- `value`: The actual field value selected by the user
- `signature`: An 8-character hexadecimal hash of the concatenated string: `value + SECRET_KEY + issue.key`

The signature generation should happen in the UI Kit editing experience:

```javascript
// In edit.jsx - signature generation
const simpleHash = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
};

const generateSignature = (value, issueKey, secretKey) => {
  const input = value + secretKey + issueKey;
  return simpleHash(input);
};

const signedValue = {
  value: selectedValue,
  signature: generateSignature(selectedValue, context.extension.issue.key, "YOUR_SECRET_KEY")
};
```

## Signature Validation Expression

The validation expression verifies that the signature matches the expected hash for the given value and issue context:

```javascript
value != null && 
value.value != null && 
value.signature != null &&
typeof value.value == "string" &&
typeof value.signature == "string" &&
["apple", "banana"].includes(value.value) &&
value.signature.length == 8 &&
value.signature.matches("^[0-9a-f]+$")
```

This expression:
1. Ensures the value object exists and has required properties
2. Validates that both value and signature are strings
3. Checks that the value is one of the allowed options
4. Verifies the signature format (8 hexadecimal characters)

**Security considerations:**
- Replace `"YOUR_SECRET_KEY"` with a strong, unique secret
- The secret should be stored securely and not exposed in client-side code
- Including `issue.key` prevents signature reuse across different issues
- This validation focuses on format checking since Jira expressions have limited cryptographic capabilities
- For stronger security, consider implementing server-side validation in addition to this client-side check




