# Forge Bulk Editable Custom Fields

## Scenario

Forge Custom Fields (and Custom Field Types) do not yet support rendering a UI Kit / Custom UI in bulk update operations (bulk edit and bulk transition), as per Jira custom field:

Some views don’t support custom edit rendering, including: boards, issue navigator, bulk edit view, transition screen, and more. In these cases the default editing experience appropriate for the field’s data type is used.

Forge custom fields of type object store data in a JSON object, and the “default editing experience” that bulk update views fall back to is a multiline text field where users may input a raw JSON object to update the field with.

To avoid a user inputting an invalid value, a developer can validate input by defining a validation Jira expression that validates the object schema. Jira expressions can be used to validate that the object matches a particular schema (e.g. that the object contains the correct properties and data types, that string properties match a particular regular expression, and so on). However this may not be sufficient to mitigate some types of invalid field values. For example, imagine a Forge custom field of type object that stores one or more identifiers fetched from an external database. A Jira expression can not validate the object against a remote database, so if the user inputs a JSON object that matches the expected schema, but is not a real value from the database, it will pass (incorrectly) pass validation. 

## Solution

Jira expressions are highly optimised and constrained, and do not have the ability to invoke APIs, so we can not readily validate identifiers in the expression. Instead, we can build a signing mechanism that generates a signature for a valid value, embeds the signature in the value being stored, and have our validator check that the update contains a valid signature.

Jira expressions lack the necessary string handling routines to implement a proper signature verification algorithm<sup>*</sup>. However validation expressions do have access to various context variables, which can be used to pass state into an expression. One of these objects is the context User object (representing the user attempting to update the field), which includes any entity properties stored against the user. User entity properties can be updated via REST, so this means we can store signatures for valid values against the context user, then check them in our validation expression. 

<sup>* At least, I haven’t figured out how to implement one. If someone manages to implement a signature verification routine natively in a Jira expression I will gladly use it!</sup>

While we can’t modify the bulk update UI directly, we can create a “helper” UI panel that allows the user to generate valid JSON objects for use in bulk updates. This UI panel will provide an editing experience similar to the custom field edit view, but display a signed JSON object for the user to copy-and-paste into the bulk update screen. If the user attempts to perform a bulk update of the custom field without using the helper, the operation will fail with an error message instructing the user to user the helper.

## Requirements

See [Set up Forge](https://developer.atlassian.com/platform/forge/set-up-forge/) for instructions to get set up.

## Quick start

- Build and deploy your app by running:
```
forge deploy
```

- Install your app in an Atlassian site by running:
```
forge install
```

- Develop your app by running `forge tunnel` to proxy invocations locally:
```
forge tunnel
```

### Notes
- Use the `forge deploy` command when you want to persist code changes.
- Use the `forge install` command when you want to install the app on a new site.
- Once the app is installed on a site, the site picks up the new app changes you deploy without needing to rerun the install command.

## Support

See [Get help](https://developer.atlassian.com/platform/forge/get-help/) for how to get help and provide feedback.
