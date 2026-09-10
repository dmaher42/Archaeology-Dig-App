import { getMuralRevealProgress, MURAL_CLUES, MURAL_ENCOUNTER, MURAL_FRAGMENT_ID, MURAL_GUARDIAN_ID } from '../journeyMuralEncounter.js';
import { getEnemySpriteDrawBox } from '../journeyEnemySprites.js';

const TAU = Math.PI * 2;

function drawText(ctx, text, x, y, color = '#fef3c7', size = 13) {
  ctx.save();
  ctx.font = `600 ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.94)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawLight(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// These are interaction glyphs and light, over the approved chamber painting.
// Character and fragment imagery still comes from the existing raster atlases.
function drawRecess(ctx, x, y, protection, active, now) {
  const alpha = active ? 0.92 : 0.48;
  ctx.save();
  ctx.strokeStyle = protection ? `rgba(165, 225, 236, ${alpha})` : `rgba(214, 163, 100, ${alpha})`;
  ctx.fillStyle = protection ? '#b8eff1' : '#d6a364';
  ctx.lineWidth = 1.5;
  ctx.shadowColor = protection ? '#61cee8' : '#c59148';
  ctx.shadowBlur = active ? 9 + Math.sin(now / 310) * 2 : 0;
  // Broken corner marks sit on the wall instead of enclosing it in a button.
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 9);
  ctx.lineTo(x - 26, y - 20);
  ctx.lineTo(x - 14, y - 20);
  ctx.moveTo(x + 14, y + 20);
  ctx.lineTo(x + 26, y + 20);
  ctx.lineTo(x + 26, y + 9);
  ctx.stroke();
  ctx.beginPath();
  if (protection) {
    // An open shelter above three memories, matching the physical clue.
    ctx.moveTo(x - 18, y + 2);
    ctx.quadraticCurveTo(x, y - 29, x + 18, y + 2);
    ctx.stroke();
    for (const offset of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.arc(x + offset, y + 7, 2.4, 0, TAU);
      ctx.fill();
    }
  } else {
    // A closed grasp: the accusation shown by the damaged image.
    ctx.moveTo(x - 15, y - 11);
    ctx.lineTo(x - 7, y - 3);
    ctx.lineTo(x - 14, y + 11);
    ctx.moveTo(x + 15, y - 11);
    ctx.lineTo(x + 7, y - 3);
    ctx.lineTo(x + 14, y + 11);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y + 2, 3.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawPrompt(ctx, current, screenX, floorY) {
  const prompt = current.muralInteraction?.activePrompt?.replace(/^E\s+/, '');
  if (!prompt || !current.player || current.cinematicTimer > 0 || current.failed) return;
  const words = prompt.split(/\s+/);
  const lines = [];
  let line = '';
  ctx.save();
  ctx.font = '600 12px Georgia, serif';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > 292) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  const visibleLines = lines.slice(0, 2);
  const textWidth = Math.max(...visibleLines.map(text => ctx.measureText(text).width));
  const width = textWidth + 57;
  const height = visibleLines.length > 1 ? 42 : 32;
  const centerX = Math.max(width / 2 + 24, Math.min(1096 - width / 2, screenX(current.player.x + current.player.width / 2)));
  const left = centerX - width / 2;
  const top = floorY + 24;
  ctx.fillStyle = 'rgba(13, 16, 17, 0.85)';
  ctx.strokeStyle = 'rgba(207, 188, 142, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, 5);
  ctx.fill();
  ctx.stroke();
  const keyX = left + 9;
  const keyY = top + (height - 20) / 2;
  ctx.fillStyle = 'rgba(226, 208, 160, 0.12)';
  ctx.strokeStyle = 'rgba(231, 212, 164, 0.56)';
  ctx.beginPath();
  ctx.roundRect(keyX, keyY, 22, 20, 3);
  ctx.fill();
  ctx.stroke();
  drawText(ctx, 'E', keyX + 11, keyY + 10, '#f7e8c1', 11);
  const textX = left + 41 + textWidth / 2;
  visibleLines.forEach((text, index) => drawText(ctx, text, textX, top + height / 2 + (index - (visibleLines.length - 1) / 2) * 16, '#f3e5c5', 12));
  ctx.restore();
}

/** Draw once after the player, before scene fades/cinematic cards. */
export function drawMuralEncounter(ctx, current, now, { drawCollectible, worldToScreenX, collectiblesLoaded = false } = {}) {
  if (!current.muralEncounterEnabled || current.currentSceneId !== 'forgotten-mural-chamber') return false;
  const cameraX = current.cameraX ?? MURAL_ENCOUNTER.cameraX;
  const screenX = (worldX) => worldToScreenX ? worldToScreenX(worldX, cameraX) : worldX - cameraX;
  const localX = (x) => screenX(MURAL_ENCOUNTER.cameraX + x);
  const floorY = MURAL_ENCOUNTER.floorY;
  const barrierX = localX(MURAL_ENCOUNTER.barrierX);
  const shelterX = localX(MURAL_ENCOUNTER.shelterX);
  const restored = Boolean(current.forgottenMuralChamberRestored);
  const defeated = Boolean(current.muralGuardianDefeated);
  const interaction = current.muralInteraction || {};
  const pulse = 0.8 + Math.sin(now / 390) * 0.2;
  const guardian = current.enemies?.find((enemy) => enemy.id === MURAL_GUARDIAN_ID);
  const inspectedClue = clue => ['inspected', 'completed', 'used'].includes(interaction.objectStates?.[clue.id]);
  const cluesReady = MURAL_CLUES.every(inspectedClue);
  const carried = interaction.carriedItemId === MURAL_FRAGMENT_ID;
  const charging = guardian?.attackWindup > 0 && !defeated && !(current.cinematicTimer > 0);
  const guardianCueY = guardian ? Math.max(60, getEnemySpriteDrawBox(guardian, 0).y - 39) : 0;
  ctx.save();

  // Light gathers along the sheltered floor, with its edge aligned to collision.
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const protectedEdgeX = restored ? barrierX : shelterX;
  const shelterGlow = ctx.createLinearGradient(protectedEdgeX - 160, 0, protectedEdgeX, 0);
  shelterGlow.addColorStop(0, 'rgba(103, 197, 207, 0)');
  shelterGlow.addColorStop(0.8, `rgba(103, 197, 207, ${charging ? 0.16 : 0.07})`);
  shelterGlow.addColorStop(1, `rgba(184, 240, 231, ${charging ? 0.38 : 0.2})`);
  ctx.fillStyle = shelterGlow;
  ctx.fillRect(protectedEdgeX - 160, floorY - 6, 160, 10);
  ctx.strokeStyle = `rgba(184, 240, 231, ${charging ? 0.75 : 0.4})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(protectedEdgeX - 72, floorY + 1);
  ctx.lineTo(protectedEdgeX, floorY + 1);
  ctx.lineTo(protectedEdgeX, floorY - (charging ? 38 : 18));
  ctx.stroke();
  ctx.restore();
  if (!restored && !defeated) drawText(ctx, 'Shelter', shelterX - 34, floorY + 15, '#b8d4d1', 10);

  if (!restored) {
    MURAL_CLUES.forEach((clue, index) => {
      const x = localX(clue.localX);
      const inspected = inspectedClue(clue);
      const active = interaction.activePromptId === clue.id;
      const y = 424 + (index === 1 ? -12 : 0);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      drawLight(ctx, x, y, active ? 32 : 20, inspected ? 'rgba(99, 213, 225, 0.12)' : `rgba(250, 219, 148, ${0.17 * pulse})`);
      ctx.strokeStyle = inspected ? 'rgba(161, 221, 220, 0.6)' : `rgba(246, 220, 166, ${active ? 0.95 : 0.58})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x, y + 6);
      ctx.lineTo(x - 5, y);
      ctx.closePath();
      ctx.stroke();
      if (active) {
        ctx.beginPath();
        for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
          ctx.moveTo(x + Math.cos(angle) * 12, y + Math.sin(angle) * 12);
          ctx.lineTo(x + Math.cos(angle) * 17, y + Math.sin(angle) * 17);
        }
        ctx.stroke();
      }
      if (inspected) {
        ctx.fillStyle = '#bddbd8';
        ctx.beginPath();
        ctx.arc(x, y, 1.7, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    });

    const fragmentPlaced = interaction.objectStates?.[MURAL_FRAGMENT_ID] === 'completed';
    if (!fragmentPlaced && collectiblesLoaded && drawCollectible) {
      const fragmentX = carried
        ? current.player.x + current.player.width / 2 + (current.player.direction || 1) * 18
        : MURAL_ENCOUNTER.cameraX + MURAL_ENCOUNTER.fragmentX;
      drawCollectible(ctx, fragmentX, carried ? current.player.y + 34 : floorY - 18, cameraX, now, '', '#80dfed', false, false, {
        key: 'scarabWingFragment', kind: 'objective', size: carried ? 23 : 29,
        anchor: 'center', hideGlow: carried || !cluesReady, ringSize: 0,
        glowAlpha: 0.18, shadowAlpha: carried ? 0 : 0.12, bobAmplitude: 0, sparkleAlpha: 0,
      });
    }
    if (cluesReady || carried) {
      drawRecess(ctx, localX(MURAL_ENCOUNTER.accusationX), 459, false, interaction.activePromptId === 'mural-accusation-recess', now);
      drawRecess(ctx, barrierX, 459, true, interaction.activePromptId === 'mural-protection-recess', now);
    }
  }

  if (charging) {
    const guardianX = screenX(guardian.x + guardian.width / 2);
    const edgeX = restored ? barrierX : shelterX;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lane = ctx.createLinearGradient(edgeX, 0, guardianX, 0);
    lane.addColorStop(0, 'rgba(249, 172, 75, 0)');
    lane.addColorStop(0.3, 'rgba(249, 172, 75, 0.025)');
    lane.addColorStop(1, 'rgba(255, 163, 56, 0.11)');
    ctx.fillStyle = lane;
    ctx.fillRect(edgeX, floorY - 42, Math.max(0, guardianX - edgeX), 38);
    ctx.strokeStyle = `rgba(255, 181, 73, ${0.2 + pulse * 0.2})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(edgeX + 3, floorY - 5);
    ctx.lineTo(guardianX, floorY - 5);
    ctx.stroke();
    drawLight(ctx, guardianX - 24, floorY - 35, 34, `rgba(255, 182, 77, ${0.24 + pulse * 0.2})`);
    ctx.restore();
    drawText(ctx, 'Blast forming', guardianX, guardianCueY, '#ebc894', 11);
  }

  const blast = current.muralBlast;
  if (blast) {
    const x = screenX(blast.x);
    const centerY = blast.y + blast.height / 2;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const tail = ctx.createLinearGradient(x, 0, x + blast.width + 90, 0);
    tail.addColorStop(0, 'rgba(255, 238, 179, 0.94)');
    tail.addColorStop(0.25, 'rgba(255, 170, 65, 0.58)');
    tail.addColorStop(1, 'rgba(255, 124, 28, 0)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.ellipse(x + blast.width / 2 + 35, centerY, blast.width / 2 + 55, blast.height / 2, 0, 0, TAU);
    ctx.fill();
    ctx.shadowColor = '#ffc575';
    ctx.shadowBlur = 17;
    ctx.strokeStyle = '#fff2c3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + blast.width / 2, centerY, Math.max(4, blast.width / 2), blast.height / 2, 0, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }

  if (restored) {
    const revealProgress = getMuralRevealProgress(current);
    const flash = Math.min(1, Math.max(0, current.muralBarrierFlash || 0) * 2);
    const barrierTop = floorY - 190 * revealProgress;
    ctx.save();
    ctx.globalAlpha = revealProgress;
    ctx.globalCompositeOperation = 'screen';
    const veil = ctx.createLinearGradient(barrierX - 24, 0, barrierX + 29, 0);
    veil.addColorStop(0, 'rgba(80, 185, 236, 0)');
    veil.addColorStop(0.5, `rgba(125, 227, 252, ${0.12 + flash * 0.15})`);
    veil.addColorStop(1, 'rgba(80, 185, 236, 0)');
    ctx.fillStyle = veil;
    ctx.fillRect(barrierX - 24, barrierTop, 53, floorY - barrierTop);
    ctx.shadowColor = '#7ee8ff';
    ctx.shadowBlur = 12 + flash * 12;
    ctx.strokeStyle = `rgba(193, 249, 255, ${0.5 + pulse * 0.12 + flash * 0.2})`;
    ctx.lineWidth = 1.5 + flash * 1.5;
    ctx.beginPath();
    ctx.moveTo(barrierX, floorY);
    ctx.bezierCurveTo(barrierX + 8 + flash * 10, floorY - 60 * revealProgress, barrierX + 7, floorY - 130 * revealProgress, barrierX, barrierTop);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(barrierX - 25, barrierTop + 10);
    ctx.quadraticCurveTo(barrierX - 11, barrierTop + 12, barrierX, barrierTop);
    ctx.quadraticCurveTo(barrierX + 11, barrierTop + 12, barrierX + 25, barrierTop + 10);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const y = floorY - ((now / 45 + i * 63) % 190) * revealProgress;
      ctx.globalAlpha = (0.15 + flash * 0.18) * revealProgress;
      ctx.beginPath();
      ctx.moveTo(barrierX - 13, y + 4);
      ctx.quadraticCurveTo(barrierX, y - 8, barrierX + 13, y + 4);
      ctx.stroke();
    }
    ctx.globalAlpha = revealProgress;
    drawLight(ctx, barrierX, floorY - 3, 42, `rgba(103, 220, 249, ${0.16 + flash * 0.18})`);
    ctx.restore();
  }

  if (guardian?.muralCounterTimer > 0 && !defeated) {
    const x = screenX(guardian.x + guardian.width / 2);
    const y = guardianCueY;
    const remaining = Math.min(1, guardian.muralCounterTimer / MURAL_ENCOUNTER.counterSeconds);
    const urgent = guardian.muralCounterTimer <= 1.2;
    drawText(ctx, urgent ? 'Return to shelter' : `J / K · Strike now · ${Math.ceil(guardian.muralCounterTimer)}s`, x, y, urgent ? '#edcf9d' : '#c5eff1', 11);
    ctx.fillStyle = 'rgba(12, 18, 22, 0.82)';
    ctx.fillRect(x - 58, y + 12, 116, 4);
    ctx.fillStyle = urgent ? '#cfa566' : '#8bd3da';
    ctx.fillRect(x - 58, y + 12, 116 * remaining, 4);
  }
  drawPrompt(ctx, current, screenX, floorY);
  ctx.restore();
  return true;
}
