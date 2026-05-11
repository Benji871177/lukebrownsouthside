# Security Specification: Southside Pty Inquiries

## Data Invariants
- An inquiry must have a valid name, phone, and message.
- `createdAt` must be a server timestamp.
- `status` defaults to 'new' on creation and is not directly modifiable by the client during creation.
- Once created, an inquiry cannot be modified or deleted by the public.

## The Dirty Dozen Payloads
1. **The ID Poisoning**: Attempt to create an inquiry with a 2MB string as `inquiryId`.
2. **The Status Hijack**: Attempt to create an inquiry with `status: 'contacted'` (bypassing the 'new' default).
3. **The Spoofed Timestamp**: Attempt to create an inquiry with a client-provided `createdAt` from 1999.
4. **The Ghost Field**: Attempt to create an inquiry with `isAdmin: true`.
5. **The Anonymous Scraping**: Attempt to list all inquiries (should be denied).
6. **The Target Update**: Attempt to update another user's inquiry (should be denied).
7. **The Delete Attack**: Attempt to delete an inquiry (should be denied).
8. **The Oversized Message**: Attempt to send a 5MB message string.
9. **The Missing Fields**: Attempt to create an inquiry without a phone number.
10. **The ID Injection**: Attempt to inject special characters into the `inquiryId`.
11. **The Read-Back**: Attempt to 'get' a specific inquiry ID by guessing.
12. **The Field Type Swap**: Attempt to send `phone` as a number instead of a string.

## Red Team Audit Results
- **Identity Spoofing**: Blocked by `create` only permission.
- **State Shortcutting**: Blocked by `affectedKeys().hasOnly()` or strict schema on create.
- **Resource Poisoning**: Blocked by `.size()` and `isValidId()` checks.
- **Query Trust**: `list` and `get` are disabled for public, preventing scraping.
