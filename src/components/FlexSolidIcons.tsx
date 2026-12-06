import React from 'react';

export type FlexSymbolId =
  | 'folder-smile'
  | 'cat'
  | 'note-pen'
  | 'translate'
  | 'chat'
  | 'magic'
  | 'plane'
  | 'flame'
  | 'lock'
  | 'headphones'
  | 'calendar'
  | 'percent'
  | 'piggy';

export interface FlexSymbolMeta {
  id: FlexSymbolId;
  label: string;
  actionText: string;
  type:
    | 'insert'
    | 'send'
    | 'emoji-toggle'
    | 'clipboard-toggle'
    | 'kaomoji-toggle'
    | 'translate-toggle'
    | 'braille-toggle';
}

export const FLEX_SYMBOLS: FlexSymbolMeta[] = [
  { id: 'folder-smile', label: 'Émojis', actionText: '😊', type: 'emoji-toggle' },
  { id: 'cat', label: 'Kaomoji', actionText: '( ● - ● )', type: 'kaomoji-toggle' },
  { id: 'note-pen', label: 'Presse-papier', actionText: '', type: 'clipboard-toggle' },
  { id: 'translate', label: 'Traduire', actionText: '', type: 'translate-toggle' },
  { id: 'magic', label: 'Art Points', actionText: '', type: 'braille-toggle' },
  { id: 'chat', label: 'Message', actionText: 'Salut ! ', type: 'insert' },
  { id: 'plane', label: 'Envoyer', actionText: '', type: 'send' },
  { id: 'flame', label: 'Tendance', actionText: '🔥', type: 'insert' },
  { id: 'lock', label: 'Privé', actionText: '🔒', type: 'insert' },
  { id: 'headphones', label: 'Audio', actionText: '🎧', type: 'insert' },
  { id: 'calendar', label: 'Date', actionText: 'Aujourd’hui ', type: 'insert' },
  { id: 'percent', label: 'Promo', actionText: '%', type: 'insert' },
  { id: 'piggy', label: 'Épargne', actionText: '€', type: 'insert' },
];

export const DEFAULT_TOP_SYMBOLS: FlexSymbolId[] = [
  'folder-smile',
  'cat',
  'note-pen',
  'translate',
  'magic',
  'plane',
];

interface FlexSolidIconProps {
  id: FlexSymbolId;
  className?: string;
}

/**
 * Chunky, rounded, solid-silhouette icons inspired by the Flex Solid Icons reference sheet.
 */
export const FlexSolidIcon: React.FC<FlexSolidIconProps> = ({ id, className = 'w-5 h-5' }) => {
  switch (id) {
    case 'folder-smile':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M4.5 3.5C3.12 3.5 2 4.62 2 6V17.5C2 19.43 3.57 21 5.5 21H18.5C20.43 21 22 19.43 22 17.5V8.5C22 6.57 20.43 5 18.5 5H11.4L9.9 3.8C9.45 3.6 8.95 3.5 8.45 3.5H4.5ZM8.5 11.2C9.2 11.2 9.75 11.75 9.75 12.45C9.75 13.15 9.2 13.7 8.5 13.7C7.8 13.7 7.25 13.15 7.25 12.45C7.25 11.75 7.8 11.2 8.5 11.2ZM15.5 11.2C16.2 11.2 16.75 11.75 16.75 12.45C16.75 13.15 16.2 13.7 15.5 13.7C14.8 13.7 14.25 13.15 14.25 12.45C14.25 11.75 14.8 11.2 15.5 11.2ZM8.3 15.5C9.4 16.6 10.7 17.15 12 17.15C13.3 17.15 14.6 16.6 15.7 15.5C16.05 15.15 16.6 15.15 16.95 15.5C17.3 15.85 17.3 16.4 16.95 16.75C15.5 18.2 13.75 18.9 12 18.9C10.25 18.9 8.5 18.2 7.05 16.75C6.7 16.4 6.7 15.85 7.05 15.5C7.4 15.15 7.95 15.15 8.3 15.5Z" />
        </svg>
      );

    case 'translate':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M5 2.5C3.34 2.5 2 3.84 2 5.5V12.5C2 14.16 3.34 15.5 5 15.5H11.5C13.16 15.5 14.5 14.16 14.5 12.5V5.5C14.5 3.84 13.16 2.5 11.5 2.5H5ZM7.25 5.4H9.25L11.6 12.6H9.65L9.18 11.05H7.32L6.85 12.6H4.9L7.25 5.4ZM7.72 9.5H8.78L8.25 7.65L7.72 9.5Z" />
          <path d="M15.8 8.5H19C20.66 8.5 22 9.84 22 11.5V18.5C22 20.16 20.66 21.5 19 21.5H12.5C10.84 21.5 9.5 20.16 9.5 18.5V16.8H11.5C13.85 16.8 15.8 14.85 15.8 12.5V8.5ZM13.3 18.6H18.2C18.65 18.6 19 18.25 19 17.8C19 17.35 18.65 17 18.2 17H16.6V13.8H18.2C18.65 13.8 19 13.45 19 13C19 12.55 18.65 12.2 18.2 12.2H16.6V11.4C16.6 10.95 16.25 10.6 15.8 10.6C15.35 10.6 15 10.95 15 11.4V12.2H14.8C14.35 12.2 14 12.55 14 13C14 13.45 14.35 13.8 14.8 13.8H15V17H13.3C12.85 17 12.5 17.35 12.5 17.8C12.5 18.25 12.85 18.6 13.3 18.6Z" />
        </svg>
      );

    case 'chat':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M5.5 3.5C3.57 3.5 2 5.07 2 7V15.5C2 17.43 3.57 19 5.5 19H6.2L5.2 21.3C4.95 21.85 5.55 22.35 6.05 22.05L10.3 19H18.5C20.43 19 22 17.43 22 15.5V7C22 5.07 20.43 3.5 18.5 3.5H5.5ZM7.5 8.8H16.5C17.05 8.8 17.5 9.25 17.5 9.8C17.5 10.35 17.05 10.8 16.5 10.8H7.5C6.95 10.8 6.5 10.35 6.5 9.8C6.5 9.25 6.95 8.8 7.5 8.8ZM7.5 12.6H13.5C14.05 12.6 14.5 13.05 14.5 13.6C14.5 14.15 14.05 14.6 13.5 14.6H7.5C6.95 14.6 6.5 14.15 6.5 13.6C6.5 13.05 6.95 12.6 7.5 12.6Z" />
        </svg>
      );

    case 'cat':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M4.2 4.1C4.55 3.75 5.15 3.85 5.55 4.25L8.4 7.1C9.5 6.65 10.7 6.4 12 6.4C13.3 6.4 14.5 6.65 15.6 7.1L18.45 4.25C18.85 3.85 19.45 3.75 19.8 4.1C20.3 4.6 20.5 6.4 20.3 9.2C21.2 10.45 21.7 11.95 21.7 13.6C21.7 17.85 17.45 20.8 12 20.8C6.55 20.8 2.3 17.85 2.3 13.6C2.3 11.95 2.8 10.45 3.7 9.2C3.5 6.4 3.7 4.6 4.2 4.1ZM6.4 11.6C5.6 11.6 5 12.2 5 13C5 13.8 5.6 14.4 6.4 14.4H9.1C9.9 14.4 10.5 13.8 10.5 13C10.5 12.2 9.9 11.6 9.1 11.6H6.4ZM14.9 11.6C14.1 11.6 13.5 12.2 13.5 13C13.5 13.8 14.1 14.4 14.9 14.4H17.6C18.4 14.4 19 13.8 19 13C19 12.2 18.4 11.6 17.6 11.6H14.9ZM10.4 16.5C10.8 17.1 11.35 17.45 12 17.45C12.65 17.45 13.2 17.1 13.6 16.5C13.85 16.15 13.75 15.65 13.4 15.4C13.05 15.15 12.55 15.25 12.3 15.6C12.15 15.8 11.85 15.8 11.7 15.6C11.45 15.25 10.95 15.15 10.6 15.4C10.25 15.65 10.15 16.15 10.4 16.5Z" />
        </svg>
      );

    case 'note-pen':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M5.5 3C3.57 3 2 4.57 2 6.5V17.5C2 19.43 3.57 21 5.5 21H12.2C11.95 20.35 11.95 19.55 12.3 18.8L13.1 17.2H6.8C6.25 17.2 5.8 16.75 5.8 16.2C5.8 15.65 6.25 15.2 6.8 15.2H14.2L15.8 13.6H6.8C6.25 13.6 5.8 13.15 5.8 12.6C5.8 12.05 6.25 11.6 6.8 11.6H17.8L19.9 9.5C20.25 9.15 20.65 8.95 21 8.85V6.5C21 4.57 19.43 3 17.5 3H5.5ZM6.8 7.6H15.2C15.75 7.6 16.2 8.05 16.2 8.6C16.2 9.15 15.75 9.6 15.2 9.6H6.8C6.25 9.6 5.8 9.15 5.8 8.6C5.8 8.05 6.25 7.6 6.8 7.6Z" />
          <path d="M21.8 12.1C22.4 12.7 22.4 13.7 21.8 14.3L16.5 19.6C16.2 19.9 15.8 20.1 15.4 20.2L13.4 20.6C12.95 20.7 12.55 20.3 12.65 19.85L13.05 17.85C13.15 17.45 13.35 17.05 13.65 16.75L18.95 11.45C19.55 10.85 20.55 10.85 21.15 11.45L21.8 12.1Z" />
        </svg>
      );

    case 'magic':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM8.3 6.2L9.05 7.95L10.8 8.7L9.05 9.45L8.3 11.2L7.55 9.45L5.8 8.7L7.55 7.95L8.3 6.2ZM15.5 7.5L16.1 8.9L17.5 9.5L16.1 10.1L15.5 11.5L14.9 10.1L13.5 9.5L14.9 8.9L15.5 7.5ZM7.6 17.4C7.05 16.85 7.05 15.95 7.6 15.4L12.7 10.3C13.25 9.75 14.15 9.75 14.7 10.3C15.25 10.85 15.25 11.75 14.7 12.3L9.6 17.4C9.05 17.95 8.15 17.95 7.6 17.4ZM17.2 14.2L17.75 15.45L19 16L17.75 16.55L17.2 17.8L16.65 16.55L15.4 16L16.65 15.45L17.2 14.2Z" />
        </svg>
      );

    case 'plane':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.9 3.1C20.2 2.4 19.1 2.25 18.1 2.65L3.6 8.65C2.55 9.1 2.45 10.55 3.45 11.15L8.55 14.1L15.65 7.95C16.05 7.6 16.65 7.65 17 8.05C17.35 8.45 17.3 9.05 16.9 9.4L9.85 15.55L12.8 20.6C13.4 21.6 14.85 21.5 15.3 20.45L21.35 5.95C21.75 4.95 21.6 3.8 20.9 3.1Z" />
        </svg>
      );

    case 'flame':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12.95 2.45C12.45 2.05 11.7 2.2 11.35 2.75C9.45 5.75 6.2 7.85 5.2 11.85C4.5 14.65 5.55 17.8 7.85 19.65C9.05 20.6 10.5 21.1 12 21.1C15.9 21.1 19 18.05 19 13.85C19 9.55 16.25 5.15 12.95 2.45ZM12 18.6C10.5 18.6 9.45 17.45 9.45 15.95C9.45 14.55 10.45 13.35 12 12.15C13.55 13.35 14.55 14.55 14.55 15.95C14.55 17.45 13.5 18.6 12 18.6Z" />
        </svg>
      );

    case 'lock':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7.5 9V7.5C7.5 5.01 9.51 3 12 3C14.49 3 16.5 5.01 16.5 7.5V9H17.5C19.43 9 21 10.57 21 12.5V17.5C21 19.43 19.43 21 17.5 21H6.5C4.57 21 3 19.43 3 17.5V12.5C3 10.57 4.57 9 6.5 9H7.5ZM9.8 9H14.2V7.5C14.2 6.28 13.22 5.3 12 5.3C10.78 5.3 9.8 6.28 9.8 7.5V9ZM12 13.3C11.35 13.3 10.8 13.85 10.8 14.5V16.2C10.8 16.85 11.35 17.4 12 17.4C12.65 17.4 13.2 16.85 13.2 16.2V14.5C13.2 13.85 12.65 13.3 12 13.3Z" />
        </svg>
      );

    case 'headphones':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 3.2C6.95 3.2 2.85 7.3 2.85 12.35V16.8C2.85 18.45 4.2 19.8 5.85 19.8H7.2C8.3 19.8 9.2 18.9 9.2 17.8V13.8C9.2 12.7 8.3 11.8 7.2 11.8H5.35C5.65 8.4 8.5 5.7 12 5.7C15.5 5.7 18.35 8.4 18.65 11.8H16.8C15.7 11.8 14.8 12.7 14.8 13.8V17.8C14.8 18.9 15.7 19.8 16.8 19.8H18.15C19.8 19.8 21.15 18.45 21.15 16.8V12.35C21.15 7.3 17.05 3.2 12 3.2Z" />
        </svg>
      );

    case 'calendar':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7.5 2.5C8.1 2.5 8.6 3 8.6 3.6V4.5H15.4V3.6C15.4 3 15.9 2.5 16.5 2.5C17.1 2.5 17.6 3 17.6 3.6V4.5H18.5C20.43 4.5 22 6.07 22 8V10.2H2V8C2 6.07 3.57 4.5 5.5 4.5H6.4V3.6C6.4 3 6.9 2.5 7.5 2.5ZM2 12.2H22V17.5C22 19.43 20.43 21 18.5 21H5.5C3.57 21 2 19.43 2 17.5V12.2Z" />
        </svg>
      );

    case 'percent':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M5.5 4.5C3.57 4.5 2 6.07 2 8V9.8C2.95 9.8 3.7 10.55 3.7 11.5C3.7 12.45 2.95 13.2 2 13.2V16C2 17.93 3.57 19.5 5.5 19.5H18.5C20.43 19.5 22 17.93 22 16V13.2C21.05 13.2 20.3 12.45 20.3 11.5C20.3 10.55 21.05 9.8 22 9.8V8C22 6.07 20.43 4.5 18.5 4.5H5.5ZM9.2 8.2C10.1 8.2 10.8 8.9 10.8 9.8C10.8 10.7 10.1 11.4 9.2 11.4C8.3 11.4 7.6 10.7 7.6 9.8C7.6 8.9 8.3 8.2 9.2 8.2ZM14.8 12.6C15.7 12.6 16.4 13.3 16.4 14.2C16.4 15.1 15.7 15.8 14.8 15.8C13.9 15.8 13.2 15.1 13.2 14.2C13.2 13.3 13.9 12.6 14.8 12.6ZM15.9 8.3C16.3 8.7 16.3 9.3 15.9 9.7L9.7 15.9C9.3 16.3 8.7 16.3 8.3 15.9C7.9 15.5 7.9 14.9 8.3 14.5L14.5 8.3C14.9 7.9 15.5 7.9 15.9 8.3Z" />
        </svg>
      );

    case 'piggy':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M14.5 4.2C13.45 4.2 12.45 4.4 11.55 4.75L9.4 3.55C8.75 3.2 7.95 3.7 8.05 4.45L8.4 6.75C6.2 8.05 4.75 10.3 4.75 12.85C4.75 14.55 5.45 16.1 6.6 17.25L6.1 19.4C5.95 20.1 6.5 20.75 7.2 20.75H8.9C9.45 20.75 9.9 20.35 10.05 19.85L10.35 18.8C11.1 18.95 11.9 19.05 12.7 19.05C13.5 19.05 14.25 18.95 14.95 18.8L15.3 19.85C15.45 20.35 15.9 20.75 16.45 20.75H18.15C18.85 20.75 19.4 20.1 19.25 19.4L18.75 17.15C19.75 16.45 20.5 15.5 20.9 14.4H21.75C22.45 14.4 23 13.85 23 13.15V11.35C23 10.65 22.45 10.1 21.75 10.1H20.85C19.85 6.7 17.4 4.2 14.5 4.2ZM12.3 8.1H15.6C16.15 8.1 16.6 8.55 16.6 9.1C16.6 9.65 16.15 10.1 15.6 10.1H12.3C11.75 10.1 11.3 9.65 11.3 9.1C11.3 8.55 11.75 8.1 12.3 8.1Z" />
        </svg>
      );
  }
};
