export const VIBRATION_COPY=Object.freeze({
 en:{label:"Vibration",hint:"Haptic feedback for impacts and major events",test:"◉ TEST",off:"Vibration is turned off in settings.",unsupported:"Vibration is not supported by this browser.",sent:"Vibration test sent.",blocked:"Vibration was blocked. Check device and browser settings."},
 tr:{label:"Titreşim",hint:"Darbe ve önemli olaylarda dokunsal geri bildirim",test:"◉ TEST ET",off:"Titreşim ayarlarda kapalı.",unsupported:"Bu tarayıcı titreşimi desteklemiyor.",sent:"Titreşim testi gönderildi.",blocked:"Titreşim engellendi. Cihaz ve tarayıcı ayarlarını kontrol et."},
 "pt-BR":{label:"Vibração",hint:"Resposta tátil em impactos e eventos importantes",test:"◉ TESTAR",off:"A vibração está desativada nas configurações.",unsupported:"Este navegador não oferece suporte à vibração.",sent:"Teste de vibração enviado.",blocked:"A vibração foi bloqueada. Verifique o dispositivo e o navegador."},
 es:{label:"Vibración",hint:"Respuesta háptica en impactos y eventos importantes",test:"◉ PROBAR",off:"La vibración está desactivada en los ajustes.",unsupported:"Este navegador no admite vibración.",sent:"Prueba de vibración enviada.",blocked:"La vibración fue bloqueada. Revisa el dispositivo y el navegador."},
 ru:{label:"Вибрация",hint:"Тактильный отклик при ударах и важных событиях",test:"◉ ТЕСТ",off:"Вибрация отключена в настройках.",unsupported:"Этот браузер не поддерживает вибрацию.",sent:"Тест вибрации отправлен.",blocked:"Вибрация заблокирована. Проверьте устройство и браузер."},
 id:{label:"Getaran",hint:"Umpan balik haptik saat benturan dan peristiwa penting",test:"◉ UJI",off:"Getaran dinonaktifkan di pengaturan.",unsupported:"Browser ini tidak mendukung getaran.",sent:"Tes getaran dikirim.",blocked:"Getaran diblokir. Periksa perangkat dan browser."},
 de:{label:"Vibration",hint:"Haptisches Feedback bei Treffern und wichtigen Ereignissen",test:"◉ TEST",off:"Vibration ist in den Einstellungen ausgeschaltet.",unsupported:"Dieser Browser unterstützt keine Vibration.",sent:"Vibrationstest gesendet.",blocked:"Vibration wurde blockiert. Prüfe Gerät und Browser."},
 fr:{label:"Vibration",hint:"Retour haptique lors des impacts et événements importants",test:"◉ TESTER",off:"La vibration est désactivée dans les paramètres.",unsupported:"Ce navigateur ne prend pas en charge la vibration.",sent:"Test de vibration envoyé.",blocked:"La vibration a été bloquée. Vérifiez l’appareil et le navigateur."},
 ja:{label:"振動",hint:"衝撃や重要なイベントで触覚フィードバック",test:"◉ テスト",off:"設定で振動がオフになっています。",unsupported:"このブラウザーは振動に対応していません。",sent:"振動テストを送信しました。",blocked:"振動がブロックされました。端末とブラウザーの設定を確認してください。"}
});
export function getVibrationCopy(locale="en"){return VIBRATION_COPY[locale]||VIBRATION_COPY.en}
export function localizeVibrationUI(locale="en",root=typeof document!=="undefined"?document:null){
 if(!root)return;
 const copy=getVibrationCopy(locale);
 const label=root.getElementById("setting-vibration-label"),hint=root.getElementById("setting-vibration-hint"),button=root.getElementById("setting-vibration-test");
 if(label)label.textContent=copy.label;
 if(hint)hint.textContent=copy.hint;
 if(button)button.textContent=copy.test;
}
