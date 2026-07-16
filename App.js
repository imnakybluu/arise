import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

const universeThemes = {
  hunter: {
    key: 'hunter',
    name: 'Sistema do Cacador',
    tagline: 'Portais, ranks e uma sombra ao seu lado.',
    accent: '#59d0ff',
    accentSoft: '#12303d',
    rankNames: ['Recruta', 'Soldado', 'Guerreiro', 'Veterano', 'Elite'],
    streakLabel: 'Portal aberto',
    partnerName: 'Sombra',
    missionFlavor: 'Missao Rank D',
  },
  breathing: {
    key: 'breathing',
    name: 'Caminho da Respiracao',
    tagline: 'Disciplina, respiracao e evolucao de elite.',
    accent: '#ff8f70',
    accentSoft: '#3d1e18',
    rankNames: ['Aprendiz', 'Guerreiro', 'Veterano', 'Elite', 'Hashira em ascensao'],
    streakLabel: 'Respiracao ativa',
    partnerName: 'Corvo',
    missionFlavor: 'Forma da Agua',
  },
};

const onboardingStory = [
  {
    title: 'Desperte com missao',
    text: 'ARISE transforma treino em progressao RPG. Cada sessao fecha um portal e empurra seu rank para cima.',
  },
  {
    title: 'Seu app entende sua realidade',
    text: 'Questionario, equipamentos disponiveis e disponibilidade semanal definem uma trilha que cabe na sua rotina.',
  },
  {
    title: 'Escolha seu universo',
    text: 'A mesma base de gamificacao muda de cara com dois temas narrativos completos.',
  },
];

const equipmentOptions = [
  'Nenhum',
  'Halteres',
  'Barra fixa',
  'Elasticos',
  'Esteira ou bike',
  'Banco',
  'Maquinas',
  'Polia',
  'Leg press',
  'Barra livre',
  'Kettlebell',
  'Academia completa',
];

const injuryOptions = ['Joelho', 'Ombro', 'Coluna', 'Punho', 'Nenhuma'];

const objectiveOptions = [
  'Emagrecer',
  'Ganhar massa',
  'Condicionamento geral',
  'Definicao',
];

const activityOptions = [
  { label: 'Sedentario', points: 0 },
  { label: 'Levemente ativo', points: 1 },
  { label: 'Moderadamente ativo', points: 2 },
  { label: 'Muito ativo', points: 3 },
];

const daysOptions = ['2 dias', '3 dias', '4 dias', '5+ dias'];
const durationOptions = ['20 min', '30 min', '45 min', '60+ min'];

const starterMissions = [
  {
    name: 'Fluxo corporal',
    duration: '28 min',
    xp: 120,
    exercises: [
      'Agachamento livre 3x15',
      'Flexao adaptada 3x10',
      'Prancha 3x30s',
      'Afundo alternado 3x12',
    ],
  },
  {
    name: 'Dominio do peso morto',
    duration: '42 min',
    xp: 160,
    exercises: [
      'Levantamento terra 4x8',
      'Puxada alta 4x10',
      'Leg press 4x12',
      'Prancha com carga 3x40s',
    ],
  },
];

const shopSections = [
  {
    title: 'Temas de universo',
    items: [
      { name: 'Sistema do Cacador', price: 'Premium', type: 'Tema' },
      { name: 'Caminho da Respiracao', price: 'Premium', type: 'Tema' },
    ],
  },
  {
    title: 'Cosmeticos',
    items: [
      { name: 'Aura de rank up', price: '280 Cristais', type: 'Animacao' },
      { name: 'Titulo Matinal', price: '120 Cristais', type: 'Titulo' },
      { name: 'Avatar Eclipse', price: '90 Gemas', type: 'Avatar' },
    ],
  },
];

function getImcScore(imc) {
  if (imc >= 18.5 && imc <= 24.9) return 2;
  if ((imc >= 25 && imc <= 29.9) || (imc >= 17 && imc <= 18.4)) return 1;
  return 0;
}

function getInitialRank(score, theme) {
  if (score <= 1) return theme.rankNames[0];
  if (score === 2) return theme.rankNames[1];
  if (score === 3) return theme.rankNames[2];
  if (score === 4) return theme.rankNames[3];
  return theme.rankNames[4];
}

function pickMission(form, theme) {
  const hasGym =
    form.equipment.includes('Academia completa') ||
    form.equipment.includes('Maquinas') ||
    form.equipment.includes('Barra livre');

  const template = hasGym ? starterMissions[1] : starterMissions[0];

  return {
    ...template,
    flavor: theme.missionFlavor,
    objective: form.objective,
    difficulty: form.activity,
    availability: `${form.daysPerWeek} / ${form.sessionDuration}`,
  };
}

function StatPill({ label, value, accent }) {
  return (
    <View style={[styles.statPill, { borderColor: accent + '44' }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
    </View>
  );
}

function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

function ProgressBar({ value, accent }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${value}%`, backgroundColor: accent }]} />
    </View>
  );
}

function ChoiceChip({ label, selected, onPress, accent, multi }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.choiceChip,
        {
          borderColor: selected ? accent : '#253142',
          backgroundColor: selected ? accent + '22' : '#101722',
        },
      ]}
    >
      <Text style={[styles.choiceText, selected && { color: '#f6fbff' }]}>
        {multi && selected ? '[x] ' : ''}
        {label}
      </Text>
    </Pressable>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState('Inicio');
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [completedOnboarding, setCompletedOnboarding] = useState(false);
  const [themeKey, setThemeKey] = useState('hunter');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [themeVisual, setThemeVisual] = useState('Aurora escura');
  const [form, setForm] = useState({
    height: '175',
    weight: '74',
    age: '24',
    sex: 'Prefiro nao informar',
    activity: 'Moderadamente ativo',
    injuries: ['Nenhuma'],
    objective: 'Condicionamento geral',
    equipment: ['Nenhum', 'Elasticos'],
    daysPerWeek: '4 dias',
    sessionDuration: '30 min',
  });

  const theme = universeThemes[themeKey];

  const assessment = useMemo(() => {
    const heightMeters = Number(form.height) / 100;
    const weight = Number(form.weight);
    const imc = heightMeters > 0 ? weight / (heightMeters * heightMeters) : 0;
    const activityPoints =
      activityOptions.find((option) => option.label === form.activity)?.points ?? 0;
    const score = activityPoints + getImcScore(imc);
    const initialRank = getInitialRank(score, theme);
    const mission = pickMission(form, theme);

    return {
      imc: imc ? imc.toFixed(1) : '--',
      score,
      initialRank,
      mission,
    };
  }, [form, theme]);

  const profile = useMemo(
    () => ({
      level: 12,
      xp: 840,
      xpToNext: 1250,
      streak: 7,
      crystals: 1260,
      gems: 80,
      title: 'Executor da Manha',
      stats: [
        { label: 'Forca', value: 18 },
        { label: 'Resistencia', value: 21 },
        { label: 'Foco', value: 16 },
      ],
      weekly: 68,
      partnerStage: 'Estagio 2',
    }),
    []
  );

  const xpProgress = Math.min((profile.xp / profile.xpToNext) * 100, 100);

  function updateForm(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleInList(key, value) {
    setForm((current) => {
      const currentValues = current[key];
      const emptyValue = key === 'equipment' ? 'Nenhum' : 'Nenhuma';

      if (value === emptyValue) {
        return { ...current, [key]: [emptyValue] };
      }

      const withoutNone = currentValues.filter((item) => item !== emptyValue);
      const exists = withoutNone.includes(value);
      const nextValues = exists
        ? withoutNone.filter((item) => item !== value)
        : [...withoutNone, value];

      return {
        ...current,
        [key]: nextValues.length ? nextValues : [emptyValue],
      };
    });
  }

  function renderStoryStep() {
    const slide = onboardingStory[onboardingStep];

    return (
      <View style={styles.onboardingBody}>
        <Text style={styles.kicker}>ARISE</Text>
        <Text style={styles.heroTitle}>{slide.title}</Text>
        <Text style={styles.heroText}>{slide.text}</Text>
        <View style={styles.paginationRow}>
          {onboardingStory.map((item, index) => (
            <View
              key={item.title}
              style={[
                styles.paginationDot,
                index === onboardingStep && { backgroundColor: theme.accent, width: 28 },
              ]}
            />
          ))}
        </View>
      </View>
    );
  }

  function renderThemeStep() {
    return (
      <View style={styles.onboardingBody}>
        <Text style={styles.kicker}>Escolha seu universo</Text>
        <Text style={styles.heroTitle}>Uma base, duas narrativas</Text>
        <Text style={styles.heroText}>
          Voce pode trocar depois na loja. Progressao, XP e missoes continuam iguais.
        </Text>
        {Object.values(universeThemes).map((option) => (
          <Pressable
            key={option.key}
            onPress={() => setThemeKey(option.key)}
            style={[
              styles.universeCard,
              themeKey === option.key && {
                borderColor: option.accent,
                backgroundColor: option.accent + '22',
              },
            ]}
          >
            <Text style={styles.universeName}>{option.name}</Text>
            <Text style={styles.universeTagline}>{option.tagline}</Text>
          </Pressable>
        ))}
      </View>
    );
  }

  function renderQuestionnaireStep() {
    return (
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent}>
        <View style={styles.onboardingBody}>
          <Text style={styles.kicker}>Classificacao inicial</Text>
          <Text style={styles.heroTitle}>Monte sua ficha</Text>
          <Text style={styles.heroText}>
            O app usa seus dados, rotina e equipamentos para gerar a primeira missao.
          </Text>
        </View>

        <Card>
          <Text style={styles.sectionTitle}>Dados basicos</Text>
          <View style={styles.fieldRow}>
            <TextInput
              value={form.height}
              onChangeText={(value) => updateForm('height', value)}
              style={styles.input}
              keyboardType="numeric"
              placeholder="Altura (cm)"
              placeholderTextColor="#708197"
            />
            <TextInput
              value={form.weight}
              onChangeText={(value) => updateForm('weight', value)}
              style={styles.input}
              keyboardType="numeric"
              placeholder="Peso (kg)"
              placeholderTextColor="#708197"
            />
          </View>
          <View style={styles.fieldRow}>
            <TextInput
              value={form.age}
              onChangeText={(value) => updateForm('age', value)}
              style={styles.input}
              keyboardType="numeric"
              placeholder="Idade"
              placeholderTextColor="#708197"
            />
            <TextInput
              value={form.sex}
              onChangeText={(value) => updateForm('sex', value)}
              style={styles.input}
              placeholder="Sexo biologico"
              placeholderTextColor="#708197"
            />
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Nivel de atividade</Text>
          <View style={styles.chipGrid}>
            {activityOptions.map((option) => (
              <ChoiceChip
                key={option.label}
                label={option.label}
                selected={form.activity === option.label}
                onPress={() => updateForm('activity', option.label)}
                accent={theme.accent}
              />
            ))}
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Lesoes e limitacoes</Text>
          <View style={styles.chipGrid}>
            {injuryOptions.map((option) => (
              <ChoiceChip
                key={option}
                label={option}
                selected={form.injuries.includes(option)}
                onPress={() => toggleInList('injuries', option)}
                accent={theme.accent}
                multi
              />
            ))}
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Objetivo principal</Text>
          <View style={styles.chipGrid}>
            {objectiveOptions.map((option) => (
              <ChoiceChip
                key={option}
                label={option}
                selected={form.objective === option}
                onPress={() => updateForm('objective', option)}
                accent={theme.accent}
              />
            ))}
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Equipamentos disponiveis</Text>
          <View style={styles.chipGrid}>
            {equipmentOptions.map((option) => (
              <ChoiceChip
                key={option}
                label={option}
                selected={form.equipment.includes(option)}
                onPress={() => toggleInList('equipment', option)}
                accent={theme.accent}
                multi
              />
            ))}
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Disponibilidade</Text>
          <Text style={styles.inlineLabel}>Dias por semana</Text>
          <View style={styles.chipGrid}>
            {daysOptions.map((option) => (
              <ChoiceChip
                key={option}
                label={option}
                selected={form.daysPerWeek === option}
                onPress={() => updateForm('daysPerWeek', option)}
                accent={theme.accent}
              />
            ))}
          </View>
          <Text style={[styles.inlineLabel, styles.spacingTop]}>Duracao media</Text>
          <View style={styles.chipGrid}>
            {durationOptions.map((option) => (
              <ChoiceChip
                key={option}
                label={option}
                selected={form.sessionDuration === option}
                onPress={() => updateForm('sessionDuration', option)}
                accent={theme.accent}
              />
            ))}
          </View>
        </Card>

        <Card style={{ borderColor: theme.accent + '55' }}>
          <Text style={styles.sectionTitle}>Resultado inicial</Text>
          <View style={styles.resultRow}>
            <StatPill label="IMC" value={assessment.imc} accent={theme.accent} />
            <StatPill label="Score" value={assessment.score} accent={theme.accent} />
            <StatPill label="Rank" value={assessment.initialRank} accent={theme.accent} />
          </View>
          <Text style={styles.resultMissionTitle}>
            Primeira missao: {assessment.mission.flavor} - {assessment.mission.name}
          </Text>
          <Text style={styles.resultMissionText}>
            {assessment.mission.duration} / {assessment.mission.objective} / {assessment.mission.availability}
          </Text>
        </Card>
      </ScrollView>
    );
  }

  function renderHub() {
    return (
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.screenContent}>
        <Text style={styles.screenTitle}>Inicio</Text>
        <Card style={[styles.heroCard, { borderColor: theme.accent + '44' }]}>
          <View style={styles.heroHeader}>
            <View>
              <Text style={styles.heroLabel}>{theme.name}</Text>
              <Text style={styles.heroRank}>{assessment.initialRank} / Nivel {profile.level}</Text>
            </View>
            <Pressable onPress={() => setSettingsVisible(true)} style={styles.settingsButton}>
              <Text style={styles.settingsButtonText}>Ajustes</Text>
            </Pressable>
          </View>
          <Text style={styles.heroMission}>
            Missao do dia: {assessment.mission.flavor} - {assessment.mission.name}
          </Text>
          <Text style={styles.heroSubtext}>
            {assessment.mission.duration} / {assessment.mission.xp} XP / parceiro {theme.partnerName}
          </Text>
          <ProgressBar value={xpProgress} accent={theme.accent} />
          <Text style={styles.progressCaption}>
            {profile.xp} / {profile.xpToNext} XP para o proximo nivel
          </Text>
        </Card>

        <View style={styles.resultRow}>
          <StatPill label="Streak" value={`${profile.streak} dias`} accent={theme.accent} />
          <StatPill label="Cristais" value={profile.crystals} accent={theme.accent} />
          <StatPill label="Gemas" value={profile.gems} accent={theme.accent} />
        </View>

        <Card>
          <Text style={styles.sectionTitle}>Meta semanal</Text>
          <Text style={styles.cardHeadline}>68% do portal ja foi fechado</Text>
          <ProgressBar value={profile.weekly} accent={theme.accent} />
          <Text style={styles.cardDescription}>
            Complete mais 2 sessoes para liberar um loot cosmetico e manter o bonus de streak.
          </Text>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Parceiro virtual</Text>
          <Text style={styles.cardHeadline}>{theme.partnerName} / {profile.partnerStage}</Text>
          <Text style={styles.cardDescription}>
            Evolui com treinos completos, alarmes respeitados e conquistas matinais antes das 6h.
          </Text>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Permissoes alvo do pitch</Text>
          <Text style={styles.cardDescription}>Notificacoes, alarmes exatos, tela cheia ao despertar e otimizacao de bateria.</Text>
        </Card>
      </ScrollView>
    );
  }

  function renderMissions() {
    return (
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.screenContent}>
        <Text style={styles.screenTitle}>Missoes</Text>
        <Card style={[styles.heroCard, { borderColor: theme.accent + '44' }]}>
          <Text style={styles.sectionTitle}>Treino ativo</Text>
          <Text style={styles.cardHeadline}>{assessment.mission.flavor} - {assessment.mission.name}</Text>
          <Text style={styles.cardDescription}>
            {assessment.mission.duration} / {assessment.mission.xp} XP / intensidade {assessment.mission.difficulty}
          </Text>
          <ProgressBar value={62} accent={theme.accent} />
          <Text style={styles.progressCaption}>Portal 62% fechado</Text>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Execucao</Text>
          {assessment.mission.exercises.map((exercise) => (
            <View key={exercise} style={styles.listRow}>
              <Text style={styles.listBullet}>-</Text>
              <Text style={styles.listText}>{exercise}</Text>
            </View>
          ))}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Feedback de dificuldade</Text>
          <View style={styles.chipGrid}>
            {['Facil', 'OK', 'Dificil'].map((option) => (
              <ChoiceChip
                key={option}
                label={option}
                selected={option === 'OK'}
                onPress={() => {}}
                accent={theme.accent}
              />
            ))}
          </View>
          <Text style={styles.cardDescription}>
            Duas sessoes seguidas em "Facil" sugerem aumento automatico de carga ou repeticao.
          </Text>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Missoes diarias</Text>
          <View style={styles.listRow}>
            <Text style={styles.listBullet}>-</Text>
            <Text style={styles.listText}>Acordar ate 10 min apos o alarme (+25 XP)</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listBullet}>-</Text>
            <Text style={styles.listText}>Fechar a missao principal do dia (+30 XP)</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listBullet}>-</Text>
            <Text style={styles.listText}>Registrar sensacao pos-treino (+30 XP)</Text>
          </View>
        </Card>
      </ScrollView>
    );
  }

  function renderShop() {
    return (
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.screenContent}>
        <Text style={styles.screenTitle}>Loja</Text>
        <Card style={styles.heroCard}>
          <Text style={styles.sectionTitle}>Modelo de monetizacao</Text>
          <Text style={styles.cardHeadline}>Freemium com Premium + cosmeticos</Text>
          <Text style={styles.cardDescription}>
            Sem vender XP ou vantagem real. Premium libera temas, periodizacao avancada e relatorios.
          </Text>
        </Card>

        {shopSections.map((section) => (
          <Card key={section.title}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item) => (
              <View key={item.name} style={styles.shopItem}>
                <View>
                  <Text style={styles.shopTitle}>{item.name}</Text>
                  <Text style={styles.shopMeta}>{item.type}</Text>
                </View>
                <Text style={[styles.shopPrice, { color: theme.accent }]}>{item.price}</Text>
              </View>
            ))}
          </Card>
        ))}

        <Card>
          <Text style={styles.sectionTitle}>Battle pass sazonal</Text>
          <Text style={styles.cardDescription}>
            Eventos a cada 2 ou 3 meses com trilha gratuita e premium focadas em titulos, avatares e animacoes.
          </Text>
        </Card>
      </ScrollView>
    );
  }

  function renderProfile() {
    return (
      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.screenContent}>
        <Text style={styles.screenTitle}>Perfil</Text>
        <Card style={[styles.heroCard, { borderColor: theme.accent + '44' }]}>
          <Text style={styles.heroLabel}>{profile.title}</Text>
          <Text style={styles.heroRank}>{assessment.initialRank}</Text>
          <Text style={styles.heroSubtext}>{theme.streakLabel} / {profile.streak} dias consecutivos</Text>
        </Card>

        <View style={styles.resultRow}>
          {profile.stats.map((stat) => (
            <StatPill key={stat.label} label={stat.label} value={stat.value} accent={theme.accent} />
          ))}
        </View>

        <Card>
          <Text style={styles.sectionTitle}>Conquistas</Text>
          <View style={styles.listRow}>
            <Text style={styles.listBullet}>-</Text>
            <Text style={styles.listText}>Treinou antes das 6h (+400 XP)</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listBullet}>-</Text>
            <Text style={styles.listText}>7 dias seguidos de missao concluida</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listBullet}>-</Text>
            <Text style={styles.listText}>Primeiro rank desbloqueado com feedback OK</Text>
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Roadmap visivel</Text>
          <Text style={styles.cardDescription}>
            Firebase Auth, Firestore, push, Health Connect, billing e um modulo nativo de despertador sao os proximos blocos.
          </Text>
        </Card>
      </ScrollView>
    );
  }

  function renderSettingsModal() {
    return (
      <Modal visible={settingsVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Configuracoes</Text>

            <View style={styles.modalRow}>
              <View>
                <Text style={styles.modalLabel}>Alarmes exatos</Text>
                <Text style={styles.modalHint}>Fluxo central do produto</Text>
              </View>
              <Switch value={alarmEnabled} onValueChange={setAlarmEnabled} thumbColor={theme.accent} />
            </View>

            <View style={styles.modalRow}>
              <View>
                <Text style={styles.modalLabel}>Lembretes de treino</Text>
                <Text style={styles.modalHint}>Canal de notificacao normal</Text>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={setReminderEnabled}
                thumbColor={theme.accent}
              />
            </View>

            <Text style={styles.modalLabel}>Tema visual</Text>
            <View style={styles.chipGrid}>
              {['Aurora escura', 'Crepusculo de fogo', 'Modo neutro'].map((option) => (
                <ChoiceChip
                  key={option}
                  label={option}
                  selected={themeVisual === option}
                  onPress={() => setThemeVisual(option)}
                  accent={theme.accent}
                />
              ))}
            </View>

            <Pressable onPress={() => setSettingsVisible(false)} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Fechar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    );
  }

  function renderOnboarding() {
    const isStory = onboardingStep < onboardingStory.length;
    const isTheme = onboardingStep === onboardingStory.length;
    const isForm = onboardingStep === onboardingStory.length + 1;

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.shell}>
          {isStory && renderStoryStep()}
          {isTheme && renderThemeStep()}
          {isForm && renderQuestionnaireStep()}

          <View style={styles.footer}>
            {onboardingStep > 0 ? (
              <Pressable
                onPress={() => setOnboardingStep((step) => Math.max(0, step - 1))}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Voltar</Text>
              </Pressable>
            ) : (
              <View />
            )}
            <Pressable
              onPress={() => {
                if (isForm) {
                  setCompletedOnboarding(true);
                  return;
                }
                setOnboardingStep((step) => step + 1);
              }}
              style={[styles.primaryButton, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.primaryButtonText}>{isForm ? 'Entrar no hub' : 'Continuar'}</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  function renderActiveTab() {
    if (activeTab === 'Inicio') return renderHub();
    if (activeTab === 'Missoes') return renderMissions();
    if (activeTab === 'Loja') return renderShop();
    return renderProfile();
  }

  if (!completedOnboarding) {
    return renderOnboarding();
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.shell}>
        {renderActiveTab()}
        <View style={styles.tabBar}>
          {['Inicio', 'Missoes', 'Loja', 'Perfil'].map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabButton,
                activeTab === tab && { backgroundColor: theme.accent + '20' },
              ]}
            >
              <Text style={[styles.tabText, activeTab === tab && { color: theme.accent }]}>{tab}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {renderSettingsModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07111b',
  },
  shell: {
    flex: 1,
    backgroundColor: '#07111b',
  },
  onboardingBody: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  kicker: {
    fontSize: 12,
    letterSpacing: 3,
    textTransform: 'uppercase',
    color: '#8ea0b7',
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 34,
    lineHeight: 40,
    color: '#f4f8fc',
    fontWeight: '800',
    marginBottom: 14,
  },
  heroText: {
    fontSize: 16,
    lineHeight: 25,
    color: '#a4b4c8',
    maxWidth: 360,
  },
  paginationRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 28,
  },
  paginationDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#213040',
  },
  universeCard: {
    borderWidth: 1,
    borderColor: '#243142',
    borderRadius: 20,
    padding: 18,
    marginTop: 16,
    backgroundColor: '#0c1623',
  },
  universeName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f4f8fc',
    marginBottom: 6,
  },
  universeTagline: {
    fontSize: 14,
    lineHeight: 21,
    color: '#9eb0c6',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  primaryButton: {
    minWidth: 132,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#59d0ff',
  },
  primaryButtonText: {
    color: '#031019',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    minWidth: 100,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#223143',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#d8e3ee',
    fontSize: 14,
    fontWeight: '700',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  screenContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
    gap: 16,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#f4f8fc',
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#0d1724',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#162232',
  },
  heroCard: {
    backgroundColor: '#0d1724',
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  heroLabel: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: '#8ea0b7',
    marginBottom: 8,
  },
  heroRank: {
    fontSize: 24,
    fontWeight: '800',
    color: '#f4f8fc',
  },
  heroMission: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f4f8fc',
    marginBottom: 8,
  },
  heroSubtext: {
    fontSize: 14,
    color: '#9cafc5',
    marginBottom: 14,
  },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: '#132131',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  progressCaption: {
    fontSize: 13,
    color: '#8194aa',
    marginTop: 10,
  },
  statPill: {
    flex: 1,
    minWidth: 92,
    backgroundColor: '#0d1724',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
  },
  statLabel: {
    fontSize: 12,
    color: '#8092a8',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  resultRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  sectionTitle: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: '#8ea0b7',
    marginBottom: 12,
  },
  cardHeadline: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f4f8fc',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: '#a2b2c6',
  },
  fieldRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#09131e',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#233244',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#eef4fb',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choiceChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  choiceText: {
    color: '#adc0d5',
    fontSize: 13,
    fontWeight: '600',
  },
  inlineLabel: {
    fontSize: 14,
    color: '#dce7f2',
    marginBottom: 10,
  },
  spacingTop: {
    marginTop: 16,
  },
  resultMissionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#eef4fb',
    marginTop: 4,
    marginBottom: 6,
  },
  resultMissionText: {
    fontSize: 14,
    color: '#98abc0',
  },
  settingsButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#132131',
  },
  settingsButtonText: {
    color: '#dce8f4',
    fontWeight: '700',
    fontSize: 13,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  listBullet: {
    color: '#8da1b8',
    marginRight: 10,
  },
  listText: {
    flex: 1,
    color: '#d6e1ec',
    lineHeight: 22,
  },
  shopItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#142130',
  },
  shopTitle: {
    color: '#eef4fb',
    fontSize: 16,
    fontWeight: '700',
  },
  shopMeta: {
    color: '#90a2b8',
    fontSize: 13,
    marginTop: 4,
  },
  shopPrice: {
    fontSize: 14,
    fontWeight: '800',
  },
  tabBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    backgroundColor: '#0b1622',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#182536',
    padding: 8,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabText: {
    color: '#8ea0b7',
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: '#00000099',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#0d1724',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: '#162232',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#eef4fb',
    marginBottom: 18,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#eef4fb',
    marginBottom: 8,
  },
  modalHint: {
    color: '#8ea0b7',
    fontSize: 13,
  },
});

export default App;
