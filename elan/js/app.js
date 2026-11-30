'use strict';
/* Point d'entrée unique. Le démarrage (10-boot) doit rester DERNIER :
   les modules qu'il utilise (licence, sync, i18n) doivent être évalués avant. */
import './01-core.js';
import './02-state.js';
import './03-logic.js';
import './04-coach.js';
import './05-app.js';
import './06-views.js';
import './07-sheets.js';
import './08-handlers.js';
import './09-actions.js';
import './12-license.js';
import './13-sync.js';
import './14-i18n.js';
import './15-academy.js';
import './10-boot.js';
