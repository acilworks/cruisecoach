# Sprint 01 - Interview Practice Improvement

## Objective

Improve the Interview Practice experience for students and simplify Question Bank management for administrators.

This sprint focuses on usability and productivity without changing the existing interview flow.

---

# Feature 1

## Interview Page Improvements

### Objective

Improve the listening experience while keeping the interview realistic.

---

## 1. Playback Speed

### Requirement

Add playback speed selection beside the Play Audio button.

Available options:

- Normal (1.0x)
- Slow (0.75x)

Default

Normal (1.0x)

The selected speed must immediately affect every audio playback.

The selection should remain active until the user leaves the interview page.

No database storage is required.

---

## UI Example

Play Audio

[ Normal ▼ ]

Options

- Normal (1.0x)
- Slow (0.75x)

---

## Technical Notes

Use the HTMLAudioElement.playbackRate property.

Example

audio.playbackRate = 1.0

or

audio.playbackRate = 0.75

Do not generate separate audio files.

---

# Feature 2

## Show / Hide English Question

### Objective

Train listening first before allowing students to read the question.

Default state

English Question = Hidden

Display only

Question Audio

Play Audio button

Translation button

---

When the student clicks

Show English Question

the English question appears.

Click again

Hide English Question

the English question disappears.

The translation feature should continue working normally.

---

## UI Example

Question

**************

[ Show English Question ]

↓

After click

What do you know about Galley Steward?

[ Hide English Question ]

---

This state only applies during the current interview session.

No database storage required.

---

# Feature 3

## Reduce Interview Questions

Current

10 random questions

New

5 random questions

Requirements

Randomly select 5 questions

Only active questions

No duplicate questions

Random every new interview session

Keep existing random logic

Only reduce total questions from

10

↓

5

---

# Feature 4

## Question Bank Import (Excel)

Administrator only.

---

### Objective

Allow administrators to upload many questions simultaneously.

---

Supported file

.xlsx

Do not support

.xls

.csv

---

## Upload Flow

Question Bank

↓

Import Questions

↓

Download Template

↓

Select File

↓

Preview

↓

Import

---

# Template Columns

| Column | Required |
|----------|----------|
| Training Program | Yes |
| Category | Yes |
| Difficulty | Yes |
| Question (English) | Yes |
| Question (Indonesia) | Yes |
| Sample Answer (English) | Yes |
| Sample Answer (Indonesia) | Yes |
| Keywords | Yes |

The column order must match exactly.

---

# Training Program Values

Allowed values

Galley Steward

Cook Helper

Waiters

Housekeeping Attendant

Laundry Technician

Case insensitive.

Trim leading and trailing spaces.

Reject unknown values.

---

# Category Values

General

Technical

Behavioral

Safety

Case insensitive.

---

# Difficulty Values

Easy

Medium

Hard

Case insensitive.

---

# Validation

Before importing

Validate every row.

Check

Required field

Unknown training program

Unknown category

Unknown difficulty

Empty question

Empty answer

---

If any validation fails

DO NOT import any data.

Display validation errors.

Example

Row 8

Unknown Training Program

"Cook"

Use

"Cook Helper"

---

# Preview

Before saving

Display

Total Rows

Valid Rows

Invalid Rows

Preview Table

The administrator must click

Confirm Import

before saving.

---

# Import Result

After success

Display

Import Successful

Imported

45 Questions

Skipped

0

Errors

0

---

# Duplicate Handling

Duplicate means

Training Program

+

Question (English)

If duplicate exists

Skip it.

Do not overwrite.

Show duplicate count.

---

# Download Template

Provide

Download Template

button.

Template filename

QuestionBank_Template.xlsx

The template should contain

Headers only.

No sample data.

---

# Permissions

Administrator only.

Students cannot access.

---

# Build Requirements

The following must continue working

Interview Practice

Question Bank

Training Programs

User Management

Authentication

No breaking changes.

All existing tests and build must pass.

npm run lint

npm run build

must succeed.