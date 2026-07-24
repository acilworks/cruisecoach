# Feature Specification

## Feature Name

Interview Listening Practice

## Objective

Create a new feature called **Interview Listening Practice**.

The purpose of this feature is to help users become familiar with real English interview conversations commonly used during Cruise Ship recruitment.

This feature is intended for passive learning by listening repeatedly to complete interview conversations.

It is NOT an AI chat feature.

It is NOT an interactive interview.

It is an audio lesson generated from the existing Question Bank.

---

# Data Source

The conversation must be generated from the existing **Question Bank**.

Each lesson is created according to the selected job category.

Supported categories:

* Cook Helper
* Galley Utility
* Kitchen Steward

Each lesson contains multiple Question & Answer pairs from the selected category.

---

# User Flow

User opens:

Interview Listening Practice

↓

Select Job Category

↓

Select Lesson

↓

Generate Conversation

↓

Play Audio

↓

Download MP3

---

# Conversation Format

Each conversation consists of two speakers.

Speaker Q

* Role: Interviewer
* Voice: Female
* Speaking Style:

  * Professional
  * Friendly
  * Clear pronunciation
  * Natural interview pace

Speaker A

* Role: Applicant
* Voice: Male
* Speaking Style:

  * Calm
  * Natural
  * Intermediate English
  * Realistic interview response

Example:

Q:
Good morning. Thank you for coming today.

A:
Good morning. Thank you for having me.

Q:
Could you please introduce yourself?

A:
My name is Ahmad. I am from Indonesia...

Continue until the lesson ends.

---

# Conversation Generation Rules

The dialogue must:

* Follow a realistic interview flow.
* Use questions from the Question Bank.
* Use the corresponding sample answers.
* Keep the conversation natural.
* Add short transitions where appropriate.
* Never repeat identical wording unnecessarily.
* Preserve the original interview meaning.

---

# Audio Generation

Each speaker should use a different voice.

Interviewer

* Female Voice

Applicant

* Male Voice

The audio should sound like a real interview.

---

# Question Separator Sound

After every interviewer question, insert a short notification sound before the applicant begins answering.

Purpose:

Help learners recognize when a new interview question begins.

Requirements:

* Very short (approximately 300–700 ms)
* Soft notification tone
* Not distracting
* Consistent throughout the lesson

Example timeline:

Q speaks

↓

Short notification tone

↓

A answers

↓

Pause

↓

Next Question

---

# Playback Controls

Provide:

* Play
* Pause
* Resume
* Stop
* Previous
* Next
* Playback Speed

  * 0.75x
  * 1.0x
  * 1.25x
  * 1.5x

Display current speaker while playing.

Highlight:

Interviewer (Q)

Applicant (A)

in real time.

---

# Transcript

Display the full conversation below the player.

Requirements:

* Auto-scroll with playback
* Highlight current sentence
* Show speaker labels (Q / A)

Optional future feature:

Hide transcript until playback finishes.

---

# Export MP3

Provide an Export MP3 button.

Requirements:

Generate one MP3 containing:

* Entire conversation
* Separator sounds
* Natural pauses
* Female interviewer voice
* Male applicant voice

The exported MP3 should be suitable for:

* Offline learning
* Mobile listening
* Repeated practice
* Listening while commuting

---

# Lesson Organization

Lessons should be grouped by category.

Example:

Cook Helper

* Lesson 1
* Lesson 2
* Lesson 3

Galley Utility

* Lesson 1
* Lesson 2

Kitchen Steward

* Lesson 1
* Lesson 2

Each lesson should automatically select different questions from the Question Bank to avoid repetitive listening.

---

# Architecture

Create separate modules.

Interview Listening

Responsible for:

* Loading questions
* Creating dialogue
* Managing lessons

Audio Generator

Responsible for:

* Voice generation
* Speaker switching
* Pause timing
* Notification sound insertion

Transcript Manager

Responsible for:

* Transcript display
* Active sentence highlighting
* Auto scrolling

Export Service

Responsible for:

* Building the complete audio
* Merging voices
* Inserting notification sounds
* Exporting MP3

Each module must remain independent and reusable.

---

# Design Principles

* Clean UI
* Simple navigation
* Beginner friendly
* Responsive layout
* Easy to extend
* Maintainable code
* Modular architecture

Do not introduce unnecessary complexity or unrelated features.

The implementation should prioritize readability, maintainability, and future scalability while remaining suitable for a personal learning application.
