# Evalands System

> A secure, lightweight, and offline desktop document management system designed specifically for **Evalands Property Services** to replace traditional physical folders with an organized, searchable digital repository.

---

## 📌 Project Overview

The **Evalands System** is built to streamline client record-keeping and property document management. It acts as a localized digital workspace that categorizes and archives sensitive client profiles alongside critical property legal documents, such as **Land Titles, Deeds of Sale, Tax Declarations, Property Photos, and Internal Notes**.

Operating **100% offline**, the system ensures strict client data confidentiality by eliminating the need for cloud hosting or external web dependencies. It delivers instant data retrieval and local file backups while keeping sensitive records isolated on the user's machine.

---

## ✨ Key Features

* **Client Profile Management:** Create, view, update, and manage comprehensive client records (A–Z index, contact info, property history).
* **Categorical Document Archiving:** Organize files into clear categories (*Tax Declarations, Titles, Deeds of Sale, Photos, Notes, etc.*).
* **Local Storage & Backup Keep:** Keeps a digitized copy of paper records so files are quickly searchable and protected against physical loss or damage.
* **Built-in Image Viewer & Printing:** Preview scanned property photos/documents directly within the app and export or print client folders seamlessly.
* **100% Serverless & Offline Operation:** Operates locally on the user's desktop with zero cloud exposure, maintaining complete data privacy and security.
* **Single-User Workspace:** Clean, distraction-free UI tailored for fast daily navigation without unnecessary network overhead.

---

## 🎨 Design & Ideation

* **Prototyping & Layout:** Designed in **Figma** with a focus on simple, high-efficiency workflows for document search and viewing.
* **AI-Assisted Concepts:** Creative UI/UX ideation and layout structures were conceptualized with the help of AI tools to maximize usability and readability.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend UI** | HTML5, CSS3, JavaScript (ES6+), TypeScript |
| **Desktop Runtime** | Tauri & Electron (Standalone Desktop Executable) |
| **Database & Storage** | Local Native File System / Local Storage (No external cloud server required) |
| **Styling & Frameworks** | Custom CSS / Tailwind CSS |

---

## 📂 System Architecture & Workflow

```text
+-----------------------------------------------------------------------------------+
|                                  EVALANDS SYSTEM                                  |
|                            (Offline Desktop Runtime)                              |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  +-----------------------------------+    +------------------------------------+  |
|  |     CLIENT MANAGEMENT ENGINE      |    |    DOCUMENT & MEDIA REPOSITORY     |  |
|  +-----------------------------------+    +------------------------------------+  |
|  | • Client Profiles (A-Z Index)     |    | • Property Land Titles             |  |
|  | • Contact Information & Addresses |    | • Legal Deeds of Sale              |  |
|  | • Property Transaction Histories  |    | • Tax Declarations                 |  |
|  | • Internal Notes & Reminders      |    | • Scanned Property Photos & Plans  |  |
|  +-----------------------------------+    +------------------------------------+  |
|                                    |        |                                     |
|                                    v        v                                     |
|  +-----------------------------------------------------------------------------+  |
|  |                        CATEGORICAL SEARCH & FILTER ENGINE                   |  |
|  |        (Instant Local Indexing, Document Viewers, & Direct Printing)        |  |
|  +-----------------------------------------------------------------------------+  |
|                                        |                                          |
|                                        v                                          |
|  +-----------------------------------------------------------------------------+  |
|  |                             LOCAL DATA STORAGE                              |  |
|  |             (100% On-Device File Storage / Zero Cloud Sync Dependencies)     |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
