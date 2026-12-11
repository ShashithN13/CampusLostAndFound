# Campus Lost and Found

A mobile application developed using **React Native (Expo)** and **Firebase Cloud Firestore** to manage lost and found item notices within a campus.

## Features

- View all Lost and Found item notices.
- Real-time data synchronization using Firebase Firestore.
- Filter items by All, Lost, and Found categories.
- Add new Lost or Found notices.
- Edit existing item details.
- Delete notices with a confirmation alert.
- Update an item's status with a single tap.
- View the total number of Lost and Found items.

## Technologies Used

- React Native
- Expo
- TypeScript
- Firebase Cloud Firestore
- Firebase Modular Web SDK
- Expo Router
- `@expo/vector-icons`

## Project Structure

```text
CampusLostAndFound/
├── app/
│   ├── _layout.tsx
│   └── index.tsx
├── config/
│   └── firebaseConfig.ts
├── services/
│   └── itemService.ts
├── package.json
├── package-lock.json
└── app.json
```

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/ShashithN13/CampusLostAndFound.git
   ```

2. Navigate to the project directory:

   ```bash
   cd CampusLostAndFound
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure Firebase:

   - Create a Firebase project.
   - Create a Cloud Firestore database.
   - Register a Web App in Firebase.
   - Add your Firebase configuration details to `config/firebaseConfig.ts`.

5. Start the Expo development server:

   ```bash
   npx expo start
   ```

6. Scan the QR code using the Expo Go application to run the app on a mobile device.

## Database

This application uses **Cloud Firestore** to store lost and found item information.

The main collection used is:

```text
lost_items
```

The application uses Firestore CRUD operations:

- Create – Add new items.
- Read – Retrieve items in real time using `onSnapshot()`.
- Update – Edit item details and change item status.
- Delete – Remove existing items.

## Screenshots

Application screenshots are available in the `Output_Screens` folder.

## Notes

- `package.json` and `package-lock.json` are included in the repository.
- `node_modules/` and local environment/configuration files should not be uploaded.
- Replace the Firebase configuration placeholders with your own project configuration before running the application.

## Developed For

Mobile Application Development – Practical Tutorial 09  
Department of Statistics & Computer Science  
University of Kelaniya
