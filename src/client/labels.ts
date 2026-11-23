export const NS = 'dsh-peak-pricing-sidebar'

export const LABELS = {
  en: {
    peak: 'Peak hours', valley: 'Off-peak hours', holiday: 'Public holiday', beijing: 'Beijing time',
    showCountdown: 'Show countdown to the next color change', remaining: '{duration} until the next color change',
    countdownFormat: 'Countdown format', localizedFormat: 'Localized', resetFormat: 'Reset',
    formatHelp: 'D days · H hours · m minutes. Double a letter for zero padding. [Text] displays as written.',
    formatPreview: 'Example {duration} · Enter to save', invalidFormat: 'Check the format characters above.',
    saveFailed: 'Could not save this display preference.', days: '{value}d', hours: '{value}h', minutes: '{value}m',
  },
  zh: {
    peak: '峰时', valley: '谷时', holiday: '节假日', beijing: '北京时间',
    showCountdown: '显示下次换色倒计时', remaining: '距下次换色还有 {duration}',
    countdownFormat: '倒计时格式', localizedFormat: '本地化', resetFormat: '重置',
    formatHelp: 'D 天 · H 小时 · m 分钟。双写补零，[文字] 原样显示。',
    formatPreview: '示例 {duration} · 回车保存', invalidFormat: '请检查上方列出的格式字符。',
    saveFailed: '无法保存此显示偏好。', days: '{value}天', hours: '{value}小时', minutes: '{value}分',
  },
  ja: {
    peak: 'ピーク時間帯', valley: 'オフピーク時間帯', holiday: '祝日', beijing: '北京時間',
    showCountdown: '次の色の切り替えまでの残り時間を表示', remaining: '次の色の切り替えまであと{duration}',
    countdownFormat: '残り時間の形式', localizedFormat: 'ローカライズ形式', resetFormat: 'リセット',
    formatHelp: 'D 日 · H 時間 · m 分。2文字でゼロ埋めし、[文字] はそのまま表示します。',
    formatPreview: '例 {duration} · Enter キーで保存', invalidFormat: '上記の書式文字を確認してください。',
    saveFailed: '表示設定を保存できませんでした。', days: '{value}日', hours: '{value}時間', minutes: '{value}分',
  },
  de: {
    peak: 'Spitzenzeit', valley: 'Nebenzeit', holiday: 'Feiertag', beijing: 'Pekinger Zeit',
    showCountdown: 'Countdown bis zum nächsten Farbwechsel anzeigen', remaining: 'Noch {duration} bis zum nächsten Farbwechsel',
    countdownFormat: 'Countdown-Format', localizedFormat: 'Lokalisiert', resetFormat: 'Zurücksetzen',
    formatHelp: 'D Tage · H Stunden · m Minuten. Doppelte Buchstaben ergänzen eine führende Null. [Text] erscheint wörtlich.',
    formatPreview: 'Beispiel {duration} · Eingabetaste zum Speichern', invalidFormat: 'Prüfe die oben angegebenen Formatzeichen.',
    saveFailed: 'Die Anzeigeeinstellung konnte nicht gespeichert werden.', days: '{value} T', hours: '{value} Std.', minutes: '{value} Min.',
  },
  es: {
    peak: 'Hora punta', valley: 'Hora valle', holiday: 'Día festivo', beijing: 'Hora de Pekín',
    showCountdown: 'Mostrar la cuenta atrás hasta el próximo cambio de color', remaining: 'Faltan {duration} para el próximo cambio de color',
    countdownFormat: 'Formato de la cuenta atrás', localizedFormat: 'Formato local', resetFormat: 'Restablecer',
    formatHelp: 'D días · H horas · m minutos. Duplica la letra para añadir un cero inicial. [Texto] aparece tal cual.',
    formatPreview: 'Ejemplo {duration} · Intro para guardar', invalidFormat: 'Revisa los caracteres de formato indicados arriba.',
    saveFailed: 'No se pudo guardar esta preferencia de visualización.', days: '{value} d', hours: '{value} h', minutes: '{value} min',
  },
  fr: {
    peak: 'Heures pleines', valley: 'Heures creuses', holiday: 'Jour férié', beijing: 'Heure de Pékin',
    showCountdown: 'Afficher le compte à rebours jusqu’au prochain changement de couleur', remaining: 'Encore {duration} avant le prochain changement de couleur',
    countdownFormat: 'Format du compte à rebours', localizedFormat: 'Format local', resetFormat: 'Réinitialiser',
    formatHelp: 'D jours · H heures · m minutes. Une lettre doublée ajoute un zéro initial. [Texte] s’affiche tel quel.',
    formatPreview: 'Exemple {duration} · Entrée pour enregistrer', invalidFormat: 'Vérifiez les caractères de format ci-dessus.',
    saveFailed: 'Impossible d’enregistrer cette préférence d’affichage.', days: '{value} j', hours: '{value} h', minutes: '{value} min',
  },
  pt: {
    peak: 'Horário de pico', valley: 'Fora de pico', holiday: 'Feriado', beijing: 'Hora de Pequim',
    showCountdown: 'Mostrar a contagem decrescente até à próxima mudança de cor', remaining: 'Faltam {duration} até à próxima mudança de cor',
    countdownFormat: 'Formato da contagem decrescente', localizedFormat: 'Formato local', resetFormat: 'Repor',
    formatHelp: 'D dias · H horas · m minutos. Duplique a letra para acrescentar um zero inicial. [Texto] aparece como escrito.',
    formatPreview: 'Exemplo {duration} · Enter para guardar', invalidFormat: 'Verifique os caracteres de formato indicados acima.',
    saveFailed: 'Não foi possível guardar esta preferência de visualização.', days: '{value} d', hours: '{value} h', minutes: '{value} min',
  },
  ru: {
    peak: 'Пиковые часы', valley: 'Непиковые часы', holiday: 'Праздничный день', beijing: 'Пекинское время',
    showCountdown: 'Показывать время до следующей смены цвета', remaining: 'До следующей смены цвета {duration}',
    countdownFormat: 'Формат обратного отсчёта', localizedFormat: 'Локальный формат', resetFormat: 'Сбросить',
    formatHelp: 'D дни · H часы · m минуты. Удвойте букву для ведущего нуля. [Текст] отображается дословно.',
    formatPreview: 'Пример {duration} · Enter для сохранения', invalidFormat: 'Проверьте символы формата, указанные выше.',
    saveFailed: 'Не удалось сохранить настройку отображения.', days: '{value} дн.', hours: '{value} ч', minutes: '{value} мин',
  },
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'dsh-peak-pricing-sidebar': keyof typeof LABELS.en
  }
}
