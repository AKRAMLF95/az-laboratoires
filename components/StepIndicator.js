import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

// Labels par défaut pour le flux 4 étapes (labo)
const DEFAULT_LABELS = ['Méthode', 'Analyses', 'Lieu', 'Date', 'Confirm.'];

const C = {
  primary:   '#1565C0',
  border:    '#E0E0E0',
  white:     '#ffffff',
  textMuted: '#78909C',
};

// total  : nombre total d'étapes (4 ou 5)
// current: étape active, 1-based
// labels : tableau de strings (optionnel, écrase DEFAULT_LABELS)
export default function StepIndicator({ total = 4, current = 1, labels }) {
  const stepLabels = (labels ?? DEFAULT_LABELS).slice(0, total);

  return (
    <View style={s.wrapper}>

      {/* ── Dots + connecting lines ── */}
      <View style={s.row}>
        {Array.from({ length: total }).map((_, i) => {
          const num      = i + 1;
          const isActive = num === current;
          const isDone   = num < current;

          return (
            <React.Fragment key={i}>
              <View style={[s.dot, isActive && s.dotActive, isDone && s.dotDone]}>
                {isDone ? (
                  <Text style={s.checkmark}>{'✓'}</Text>
                ) : (
                  <Text style={isActive ? s.numActive : s.num}>
                    {String(num)}
                  </Text>
                )}
              </View>
              {i < total - 1 ? (
                <View style={[s.line, isDone ? s.lineOn : s.lineOff]} />
              ) : null}
            </React.Fragment>
          );
        })}
      </View>

      {/* ── Labels ── */}
      <View style={s.labels}>
        {stepLabels.map((lbl, i) => (
          <Text
            key={i}
            style={[s.label, i + 1 === current && s.labelActive]}
          >
            {lbl}
          </Text>
        ))}
      </View>

    </View>
  );
}

const s = StyleSheet.create({
  wrapper: {
    backgroundColor: C.white,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  dot: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: C.border,
    borderWidth: 2, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  dotActive: {
    backgroundColor: C.primary, borderColor: C.primary,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35, shadowRadius: 4,
    elevation: 4,
  },
  dotDone: { backgroundColor: C.primary, borderColor: C.primary },

  num:       { fontSize: 12, fontWeight: '700', color: C.textMuted },
  numActive: { fontSize: 12, fontWeight: '700', color: C.white },
  checkmark: { fontSize: 12, fontWeight: '900', color: C.white },

  line: { flex: 1, height: 2, marginHorizontal: 3, maxWidth: 40 },
  lineOn:  { backgroundColor: C.primary },
  lineOff: { backgroundColor: C.border },

  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
    paddingHorizontal: 2,
  },
  label: {
    fontSize: 9, fontWeight: '600',
    color: C.textMuted,
    flex: 1, textAlign: 'center',
  },
  labelActive: { color: C.primary },
});
