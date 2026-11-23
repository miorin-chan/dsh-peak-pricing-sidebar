export const NS = 'dsh-peak-pricing-sidebar'

export const LABELS = {
  en: {
    peak: 'Peak hours', valley: 'Off-peak hours', holiday: 'Public holiday', beijing: 'Beijing time',
    showCountdown: 'Show countdown to the next color change', remaining: '{duration} until the next color change',
    countdownFormat: 'Countdown format', localizedFormat: 'Localized',
    saveFailed: 'Could not save this display preference.', days: '{value}d', hours: '{value}h', minutes: '{value}m',
  },
  zh: {
    peak: '峰时', valley: '谷时', holiday: '节假日', beijing: '北京时间',
    showCountdown: '显示下次换色倒计时', remaining: '距下次换色还有 {duration}',
    countdownFormat: '倒计时格式', localizedFormat: '本地化',
    saveFailed: '无法保存此显示偏好。', days: '{value}天', hours: '{value}小时', minutes: '{value}分',
  },
  ja: {
    peak: 'ピーク時間帯', valley: 'オフピーク時間帯', holiday: '祝日', beijing: '北京時間',
    showCountdown: '次の色の切り替えまでの残り時間を表示', remaining: '次の色の切り替えまであと{duration}',
    countdownFormat: '残り時間の形式', localizedFormat: 'ローカライズ形式',
    saveFailed: '表示設定を保存できませんでした。', days: '{value}日', hours: '{value}時間', minutes: '{value}分',
  },
  de: {
    peak: 'Spitzenzeit', valley: 'Nebenzeit', holiday: 'Feiertag', beijing: 'Pekinger Zeit',
    showCountdown: 'Countdown bis zum nächsten Farbwechsel anzeigen', remaining: 'Noch {duration} bis zum nächsten Farbwechsel',
    countdownFormat: 'Countdown-Format', localizedFormat: 'Lokalisiert',
    saveFailed: 'Die Anzeigeeinstellung konnte nicht gespeichert werden.', days: '{value} T', hours: '{value} Std.', minutes: '{value} Min.',
  },
  es: {
    peak: 'Hora punta', valley: 'Hora valle', holiday: 'Día festivo', beijing: 'Hora de Pekín',
    showCountdown: 'Mostrar la cuenta atrás hasta el próximo cambio de color', remaining: 'Faltan {duration} para el próximo cambio de color',
    countdownFormat: 'Formato de la cuenta atrás', localizedFormat: 'Formato local',
    saveFailed: 'No se pudo guardar esta preferencia de visualización.', days: '{value} d', hours: '{value} h', minutes: '{value} min',
  },
  fr: {
    peak: 'Heures pleines', valley: 'Heures creuses', holiday: 'Jour férié', beijing: 'Heure de Pékin',
    showCountdown: 'Afficher le compte à rebours jusqu’au prochain changement de couleur', remaining: 'Encore {duration} avant le prochain changement de couleur',
    countdownFormat: 'Format du compte à rebours', localizedFormat: 'Format local',
    saveFailed: 'Impossible d’enregistrer cette préférence d’affichage.', days: '{value} j', hours: '{value} h', minutes: '{value} min',
  },
  pt: {
    peak: 'Horário de pico', valley: 'Fora de pico', holiday: 'Feriado', beijing: 'Hora de Pequim',
    showCountdown: 'Mostrar a contagem decrescente até à próxima mudança de cor', remaining: 'Faltam {duration} até à próxima mudança de cor',
    countdownFormat: 'Formato da contagem decrescente', localizedFormat: 'Formato local',
    saveFailed: 'Não foi possível guardar esta preferência de visualização.', days: '{value} d', hours: '{value} h', minutes: '{value} min',
  },
  ru: {
    peak: 'Пиковые часы', valley: 'Непиковые часы', holiday: 'Праздничный день', beijing: 'Пекинское время',
    showCountdown: 'Показывать время до следующей смены цвета', remaining: 'До следующей смены цвета {duration}',
    countdownFormat: 'Формат обратного отсчёта', localizedFormat: 'Локальный формат',
    saveFailed: 'Не удалось сохранить настройку отображения.', days: '{value} дн.', hours: '{value} ч', minutes: '{value} мин',
  },
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'dsh-peak-pricing-sidebar': keyof typeof LABELS.en
  }
}
