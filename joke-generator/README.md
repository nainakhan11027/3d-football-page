# Random Joke Generator

## Overview
A professional, interactive random joke generator that fetches jokes from an external API (JokeAPI). Features a beautiful dark theme UI with smooth animations and multiple interactive features.

## Features

### 🎭 Joke Categories
- **Any** - Random jokes from all categories
- **General** - Clean, family-friendly jokes
- **Programming** - Tech and coding jokes
- **Knock-Knock** - Classic knock-knock jokes
- **Spooky** - Halloween-themed jokes

### 🎨 Interactive Features
- **Get Joke** - Fetch a random joke instantly
- **Copy to Clipboard** - Share jokes with one click
- **Share Button** - Native sharing (iOS/Android)
- **Favorite System** - Save your favorite jokes locally
- **View Favorites** - Browse all saved jokes
- **Real-time Stats** - Track jokes told and favorites count

### ✨ Design Elements
- Modern dark theme with cyan/red accents
- Glass morphism effect on UI panels
- Smooth animations and transitions
- Responsive design for all devices
- Professional typography and spacing
- Animated background gradients
- Loading spinner feedback

## API Integration

**API Used:** [JokeAPI](https://jokeapi.dev/)

- **Endpoint:** `https://v2.jokeapi.dev/joke/{category}`
- **Type Support:** Single-line and two-part jokes
- **No Authentication:** Free public API
- **Rate Limit:** 120 requests/minute

## Technologies

- **HTML5** - Semantic markup
- **CSS3** - Advanced styling, animations, glass morphism
- **Vanilla JavaScript** - API integration and DOM manipulation
- **LocalStorage** - Persistent favorites storage
- **Font Awesome** - Icons

## Installation

1. Clone the repository:
```bash
git clone https://github.com/nainakhan11027/3d-football-page.git
cd 3d-football-page/joke-generator
```

2. Open `index.html` in your browser

3. Start getting jokes!

## File Structure

```
joke-generator/
├── index.html    # Main HTML file with structure
├── styles.css    # Professional styling and animations
├── script.js     # Joke API integration and logic
└── README.md     # This file
```

## Usage

### Getting a Joke
1. Select a category from the dropdown (optional)
2. Click "Get Joke" button
3. A random joke will appear in the card

### Managing Favorites
1. Click "Favorite" button to save a joke
2. Click "View Favorites" to see all saved jokes
3. Click the share icon on a favorite to load it
4. Click the trash icon to delete a favorite

### Sharing
- **Copy**: Copies the joke to your clipboard
- **Share**: Uses native sharing on supported devices

## Key Functions

### `fetchJoke()`
Fetches a random joke from the JokeAPI based on selected category.

### `displayJoke(joke)`
Renders the joke in the UI with proper formatting for single or two-part jokes.

### `toggleFavorite()`
Adds or removes the current joke from favorites and saves to localStorage.

### `copyJoke()`
Copies the full joke text to the user's clipboard.

### `shareJoke()`
Uses the Web Share API to share jokes (mobile devices).

## Local Storage

Favorites are automatically saved to `localStorage.jokeGeneratorFavorites`:
```json
[
  {
    "type": "single",
    "joke": "...",
    "category": "...",
    "difficulty": "..."
  }
]
```

## Browser Compatibility

- ✅ Chrome/Edge (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Mobile browsers
- ✅ Touch-enabled devices

## Responsive Breakpoints

- **Desktop**: Full 3-column grid layout
- **Tablet**: Adjusted grid for medium screens
- **Mobile**: Stack layout (768px and below)

## Performance

- **Optimized for 60 FPS** animations
- **Lazy Loading** of favorites list
- **Efficient DOM manipulation**
- **Minimal dependencies** (all vanilla JS)

## Error Handling

- Toast notifications for errors
- Graceful fallback if API fails
- Connection error messages
- Category not found handling

## Future Enhancements

- [ ] Dark/Light theme toggle
- [ ] Joke search functionality
- [ ] Export favorites as PDF
- [ ] Joke rating system
- [ ] History tracking
- [ ] Multiple user profiles
- [ ] Offline mode with cached jokes
- [ ] Translation support

## Credits

- **JokeAPI** - Joke data source
- **Font Awesome** - Icon library
- Created by [nainakhan11027](https://github.com/nainakhan11027)

## License

MIT License - Free to use and modify
