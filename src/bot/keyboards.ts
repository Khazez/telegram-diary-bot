import { InlineKeyboard, Keyboard } from 'grammy';
import { t } from '../i18n/index.js';
import type { Language } from '../types/index.js';

export function langKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .text('🇷🇺 Русский', 'lang:ru')
    .text('🇰🇿 Қазақша', 'lang:kk');
}

export function mainKeyboard(lang: Language): Keyboard {
  return new Keyboard()
    .text(t(lang, 'btnToday'))
    .text(t(lang, 'btnWeek'))
    .row()
    .text(t(lang, 'btnHelp'))
    .resized();
}
