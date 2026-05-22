import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Modal,
  Animated,
  ActivityIndicator,
  Dimensions,
  Platform,
  Alert,
  KeyboardAvoidingView
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import * as DocumentPicker from 'expo-document-picker';

// Helper to format bytes to human readable sizes
const formatBytes = (bytes) => {
  if (bytes === undefined || bytes === null || isNaN(bytes)) return '';
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = 1;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// =========================================================================
// TRANSLATIONS
// =========================================================================

const translations = {
  English: {
    // Header titles
    portal: 'Linkedeal Portal',
    myProjects: 'My Startup Proposals',
    inbox: 'Investor Inbox',
    capital: 'Capital Matching',
    settings: 'Founder Settings',

    // Settings screen
    editIdentity: 'Edit Identity Settings',
    founderName: 'Founder Full Name',
    corporateEmail: 'Corporate Email Contact',
    saveProfile: 'Save Profile Identity',
    changeCredentials: 'Change Credentials',
    currentPassword: 'Current Secure Password',
    newPassword: 'Brand-New Password',
    updatePassword: 'Update Password',
    systemConfig: 'System Configuration',
    systemLanguage: 'System Language',
    currently: 'Currently',
    security: 'Security Protocols',
    securitySub: 'Standard biometrics activated',
    signOut: 'Sign Out Founder Session',
    profileSaved: 'Profile Saved',
    profileSavedMsg: 'Startup profile settings updated successfully.',
    requiredFields: 'Required Fields',
    requiredFieldsMsg: 'Founder and corporate email cannot be empty.',
    fillPassword: 'Fill password fields',
    passwordMin: 'Password must be min 6 chars',
    passwordChanged: 'Password changed successfully ✅',
    signOutTitle: 'Sign Out Account',
    signOutMsg: 'Are you sure you want to terminate session and exit dashboard?',
    cancel: 'Cancel',
    confirmLogout: 'Confirm Logout',
  },
  French: {
    // Header titles
    portal: 'Portail Linkedeal',
    myProjects: 'Mes Propositions',
    inbox: 'Messagerie Investisseurs',
    capital: 'Correspondance Capital',
    settings: 'Paramètres Fondateur',

    // Settings screen
    editIdentity: 'Modifier les Paramètres',
    founderName: 'Nom Complet du Fondateur',
    corporateEmail: 'Email Professionnel',
    saveProfile: 'Sauvegarder le Profil',
    changeCredentials: 'Changer les Identifiants',
    currentPassword: 'Mot de Passe Actuel',
    newPassword: 'Nouveau Mot de Passe',
    updatePassword: 'Mettre à Jour',
    systemConfig: 'Configuration Système',
    systemLanguage: 'Langue du Système',
    currently: 'Actuellement',
    security: 'Protocoles de Sécurité',
    securitySub: 'Biométrie standard activée',
    signOut: 'Déconnexion de la Session',
    profileSaved: 'Profil Sauvegardé',
    profileSavedMsg: 'Les paramètres du profil ont été mis à jour.',
    requiredFields: 'Champs Requis',
    requiredFieldsMsg: 'Le nom et l\'email ne peuvent pas être vides.',
    fillPassword: 'Remplissez les champs mot de passe',
    passwordMin: 'Le mot de passe doit faire min 6 caractères',
    passwordChanged: 'Mot de passe changé avec succès ✅',
    signOutTitle: 'Déconnexion',
    signOutMsg: 'Voulez-vous vraiment terminer la session et quitter le tableau de bord ?',
    cancel: 'Annuler',
    confirmLogout: 'Confirmer la Déconnexion',
  }
};

// =========================================================================
// GLOBAL STATE & CONTEXT PROVIDER
// =========================================================================

const AppContext = createContext();

const initialProjects = [
  {
    id: 'proj-1',
    title: 'SolarGrid Smart Grid',
    domain: 'CleanTech',
    budget: '$150,000',
    phase: 'MVP',
    description: 'AI-powered smart grid management system for residential solar energy storage optimization, reducing grid dependency by 40%.',
    score: 92,
    status: 'AI Verified',
    strengths: [
      'Highly scalable SaaS & hardware model',
      'Strong carbon offset potential (4.2M tons/yr)',
      'Working prototype tested with 50+ residential units'
    ],
    weaknesses: [
      'High upfront installation and sensor costs',
      'Complex local regulatory utility approvals required'
    ],
    recommendations: [
      'Pivot to a hardware-as-a-service lease structure to lower friction.',
      'Partner with regional developers for direct new-build integrations.',
      'Apply for federal green energy infrastructure grants.'
    ],
    pdfName: 'solargrid_business_plan.pdf'
  }
];

const initialInvestors = [
  {
    id: 'inv-1',
    name: 'Vertex Climate Ventures',
    representative: 'Alex Mercer',
    amount: '$250,000',
    domain: 'CleanTech / AI',
    matchScore: '96%',
    avatar: 'V',
    bio: 'Early-stage venture capital firm investing in innovative climate tech, energy storage, and AI-enabled carbon solutions.',
    logoColor: '#0F52BA',
    chatInitiated: true
  },
  {
    id: 'inv-2',
    name: 'Green Horizons Capital',
    representative: 'Elena Rostova',
    amount: '$150,000',
    domain: 'CleanTech',
    matchScore: '92%',
    avatar: 'G',
    bio: 'Impact-first investment group targeting smart cities, waste circularity, and residential solar innovations.',
    logoColor: '#10B981',
    chatInitiated: false
  },
  {
    id: 'inv-3',
    name: 'Apex ESG Capital',
    representative: 'Marcus Vance',
    amount: '$500,000',
    domain: 'SaaS / Tech',
    matchScore: '89%',
    avatar: 'A',
    bio: 'Growth stage private equity and venture fund supporting enterprise SaaS with high measurable environmental impacts.',
    logoColor: '#8B5CF6',
    chatInitiated: false
  }
];

const initialChats = [
  {
    id: 'chat-1',
    investorId: 'inv-1',
    messages: [
      { id: 'm1', sender: 'investor', text: "Hi Sarah, I reviewed your SolarGrid Smart Grid pitch and I'm very impressed with the 40% grid dependency reduction claim.", time: '10:30 AM' },
      { id: 'm2', sender: 'startup', text: "Hi Alex! Thank you. We validated those numbers across 50 residential test units over the last 6 months.", time: '10:35 AM' },
      { id: 'm3', sender: 'investor', text: "Outstanding. Do you have time for a brief call this Thursday at 2:00 PM EST to discuss terms?", time: '10:36 AM' }
    ],
    lastMessage: "Outstanding. Do you have time for a brief call this Thursday to discuss terms?",
    time: '10:36 AM',
    unread: true
  }
];

const initialNotifications = [
  {
    id: 'notif-1',
    title: 'New Investor Match!',
    message: 'Vertex Climate Ventures viewed your SolarGrid Smart Grid project and expressed high interest in investing.',
    type: 'investor',
    time: '2 hours ago',
    read: false
  },
  {
    id: 'notif-3',
    title: 'Account Activated',
    message: 'Welcome to funding platform. Complete your profile details to unlock direct matches with 50+ VCs.',
    type: 'system',
    time: '1 day ago',
    read: true
  }
];

const initialProfile = {
  name: 'EcoSphere Tech Inc.',
  founder: 'Sarah Jenkins',
  email: 'contact@ecosphere.io',
  domain: 'CleanTech',
  city: 'San Francisco, CA',
  bio: 'EcoSphere Tech is dedicated to building software and hardware infrastructure that accelerates the clean energy transition for modern households.',
  founded: '2024',
  employees: '12'
};

const initialChatbotMessages = [
  {
    id: 'cb-1',
    sender: 'bot',
    text: "Hello founder! 👋 I am your Linkedeal AI Assistant. I can help analyze your pitch, explain ESG metrics, prepare for VC meetings, or improve your AI Score.\n\nBonjour fondateur ! 👋 Je suis votre assistant IA Linkedeal. Je peux vous aider à analyser votre pitch, expliquer les critères ESG, préparer vos réunions avec les investisseurs ou améliorer votre score IA.",
    time: '10:00 AM'
  }
];

export function AppProvider({ children }) {
  const [projects, setProjects] = useState(initialProjects);
  const [chatbotMessages, setChatbotMessages] = useState(initialChatbotMessages);
  const [investors, setInvestors] = useState(initialInvestors);
  const [chats, setChats] = useState(initialChats);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [profile, setProfile] = useState(initialProfile);
  const [language, setLanguage] = useState('English');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const totalProjects = projects.length;
  const avgScore = projects.length > 0
    ? Math.round(projects.reduce((acc, curr) => acc + curr.score, 0) / projects.length)
    : 0;
  const investorCount = investors.length;

  const addProject = (newProj) => {
    setProjects(prev => [newProj, ...prev]);
  };

  const updateProject = (updatedProj) => {
    setProjects(prev => prev.map(p => p.id === updatedProj.id ? updatedProj : p));
  };

  const deleteProject = (id) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const addNotification = (notif) => {
    setNotifications(prev => [
      { id: `notif-${Date.now()}`, read: false, time: 'Just now', ...notif },
      ...prev
    ]);
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markNotificationAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const addMessageToChat = (chatId, text, sender) => {
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChats(prevChats => prevChats.map(c => {
      if (c.id === chatId) {
        const newMsg = {
          id: `m-${Date.now()}`,
          sender,
          text,
          time: timeString
        };
        return {
          ...c,
          messages: [...c.messages, newMsg],
          lastMessage: text,
          time: timeString,
          unread: sender === 'investor'
        };
      }
      return c;
    }));
  };

  const markChatAsRead = (chatId) => {
    setChats(prevChats => prevChats.map(c => c.id === chatId ? { ...c, unread: false } : c));
  };

  const initiateChatFromInvestor = (investorId, initialMsg) => {
    const investor = investors.find(i => i.id === investorId);
    if (!investor) return;

    const existing = chats.find(c => c.investorId === investorId);
    if (existing) return;

    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newChatId = `chat-${Date.now()}`;
    const newChatObj = {
      id: newChatId,
      investorId,
      messages: [
        { id: `m-${Date.now()}`, sender: 'investor', text: initialMsg, time: timeString }
      ],
      lastMessage: initialMsg,
      time: timeString,
      unread: true
    };

    setChats(prev => [newChatObj, ...prev]);
    setInvestors(prev => prev.map(i => i.id === investorId ? { ...i, chatInitiated: true } : i));
  };

  const addMessageToChatbot = (text, sender, pdfName = undefined, pdfSize = undefined, pdfUri = undefined) => {
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: `cb-${Date.now()}`,
      sender,
      text,
      time: timeString,
      pdfName,
      pdfSize,
      pdfUri
    };
    setChatbotMessages(prev => [...prev, newMsg]);
  };

  return (
    <AppContext.Provider value={{
      projects, setProjects, addProject, updateProject, deleteProject,
      investors, setInvestors,
      chats, setChats, addMessageToChat, markChatAsRead, initiateChatFromInvestor,
      notifications, setNotifications, addNotification, markAllNotificationsAsRead, markNotificationAsRead, clearNotifications,
      profile, setProfile,
      language, setLanguage,
      isLoggedIn, setIsLoggedIn,
      totalProjects, avgScore, investorCount,
      chatbotMessages, setChatbotMessages, addMessageToChatbot
    }}>
      {children}
    </AppContext.Provider>
  );
}

// =========================================================================
// REUSABLE COMPONENTS
// =========================================================================

function AppButton({ title, onPress, type = 'primary', style, textStyle, icon, loading, disabled }) {
  let buttonStyle = styles.btnPrimary;
  let textLabelStyle = styles.btnTextPrimary;

  if (type === 'secondary') {
    buttonStyle = styles.btnSecondary;
    textLabelStyle = styles.btnTextSecondary;
  } else if (type === 'outline') {
    buttonStyle = styles.btnOutline;
    textLabelStyle = styles.btnTextOutline;
  } else if (type === 'danger') {
    buttonStyle = styles.btnDanger;
    textLabelStyle = styles.btnTextDanger;
  }

  return (
    <TouchableOpacity
      style={[
        styles.btnBase,
        buttonStyle,
        style,
        (disabled || loading) && styles.btnDisabled
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator size="small" color={type === 'outline' || type === 'secondary' ? '#0F52BA' : '#FFFFFF'} />
      ) : (
        <View style={styles.btnContent}>
          {icon && <Ionicons name={icon} size={18} color={disabled ? '#94A3B8' : (type === 'outline' || type === 'secondary' ? '#0F52BA' : '#FFFFFF')} style={{ marginRight: 8 }} />}
          <Text style={[styles.btnTextBase, textLabelStyle, textStyle, disabled && styles.btnTextDisabled]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

function AppCard({ children, style, onPress }) {
  if (onPress) {
    return (
      <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.95}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

function AppInput({ label, placeholder, value, onChangeText, secureTextEntry, keyboardType, icon, style, error }) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.inputContainer, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={[
        styles.inputWrapper,
        isFocused && styles.inputWrapperFocused,
        error && styles.inputWrapperError
      ]}>
        {icon && <Ionicons name={icon} size={20} color={error ? '#EF4444' : (isFocused ? '#0F52BA' : '#64748B')} style={{ marginRight: 10 }} />}
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </View>
      {error && <Text style={styles.inputErrorText}>{error}</Text>}
    </View>
  );
}

function AppHeader({ title, navigation, showBack = false, showNotif = true }) {
  const { notifications } = useContext(AppContext);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <View style={styles.header}>
      {showBack ? (
        <TouchableOpacity style={styles.headerBackBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#0F52BA" />
        </TouchableOpacity>
      ) : (
        <View style={styles.headerSpacer} />
      )}
      <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
      {showNotif ? (
        <TouchableOpacity style={styles.headerNotifBtn} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons name="notifications-outline" size={24} color="#1E293B" />
          {unreadCount > 0 && (
            <View style={styles.headerNotifBadge}>
              <Text style={styles.headerNotifBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      ) : (
        <View style={styles.headerSpacer} />
      )}
    </View>
  );
}

// =========================================================================
// SCREENS IMPLEMENTATIONS
// =========================================================================

// 1. WELCOME SCREEN
function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safeContainerWelcome}>
      <ExpoStatusBar style="light" />
      <View style={styles.welcomeHeroBg}>
        <View style={styles.logoRingOuter}>
          <View style={styles.logoRingInner}>
            <Text style={styles.logoTextChar}>L</Text>
          </View>
        </View>
        <Text style={styles.welcomeBrand}>Linkedeal</Text>
        <Text style={styles.welcomeTagline}>Elevate Your Idea. Secure Your Capital.</Text>
      </View>

      <View style={styles.welcomeBottomCard}>
        <Text style={styles.welcomeIntroText}>
          The premium intelligence-driven matching platform for modern startup founders seeking early-stage venture funding.
        </Text>

        <AppButton
          title="Sign In to Dashboard"
          onPress={() => navigation.navigate('Login')}
          style={styles.welcomePrimaryBtn}
          icon="log-in-outline"
        />

        <AppButton
          title="Register Your Startup"
          onPress={() => navigation.navigate('Register')}
          type="outline"
          style={styles.welcomeSecondaryBtn}
        />

        <Text style={styles.welcomeFooterText}>By continuing, you agree to our Terms of Service</Text>
      </View>
    </SafeAreaView>
  );
}

// 2. LOGIN SCREEN
function LoginScreen({ navigation }) {
  const { setIsLoggedIn } = useContext(AppContext);
  const [email, setEmail] = useState('founder@ecosphere.io');
  const [password, setPassword] = useState('password123');
  const [errors, setErrors] = useState({});

  const handleLogin = () => {
    let newErrors = {};
    if (!email) newErrors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email address format';

    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoggedIn(true);
    navigation.replace('Main');
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.loginBackArrow}>
            <Ionicons name="arrow-back" size={24} color="#0F52BA" />
          </TouchableOpacity>

          <View style={styles.loginHeaderGroup}>
            <Text style={styles.authTitle}>Welcome Back</Text>
            <Text style={styles.authSub}>Enter your credentials to manage your business applications</Text>
          </View>

          <View style={styles.authForm}>
            <AppInput
              label="Startup Email"
              placeholder="e.g. founder@company.com"
              value={email}
              onChangeText={(text) => { setEmail(text); setErrors(prev => ({ ...prev, email: null })); }}
              icon="mail-outline"
              keyboardType="email-address"
              error={errors.email}
            />

            <AppInput
              label="Secure Password"
              placeholder="••••••••"
              value={password}
              onChangeText={(text) => { setPassword(text); setErrors(prev => ({ ...prev, password: null })); }}
              secureTextEntry
              icon="lock-closed-outline"
              error={errors.password}
            />

            <TouchableOpacity style={styles.forgotBtn}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <AppButton
              title="Authenticate Account"
              onPress={handleLogin}
              style={{ marginTop: 15 }}
            />

            <View style={styles.authSwitchRow}>
              <Text style={styles.authSwitchLabel}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.authSwitchLink}>Register startup</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// 3. REGISTER STARTUP SCREEN
function RegisterScreen({ navigation }) {
  const { setProfile, setIsLoggedIn, addNotification } = useContext(AppContext);
  const [startupName, setStartupName] = useState('');
  const [founderName, setFounderName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [domain, setDomain] = useState('CleanTech');
  const [city, setCity] = useState('');
  const [errors, setErrors] = useState({});
  const [showDomainSelector, setShowDomainSelector] = useState(false);

  const domains = ['CleanTech', 'SaaS / AI', 'FinTech', 'HealthTech', 'E-Commerce', 'PropTech', 'Other'];

  const handleRegister = () => {
    let newErrors = {};
    if (!startupName.trim()) newErrors.startupName = 'Startup business name is required';
    if (!founderName.trim()) newErrors.founderName = 'Founder full name is required';
    if (!email) newErrors.email = 'Contact email address is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email address';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Must be at least 6 characters';
    if (!city.trim()) newErrors.city = 'Operating country & city is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const newProfile = {
      name: startupName,
      founder: founderName,
      email: email,
      domain: domain,
      city: city,
      bio: `${startupName} is an innovative pioneer built in the ${domain} ecosystem, led by ${founderName}.`,
      founded: '2026',
      employees: '1-5'
    };

    setProfile(newProfile);
    setIsLoggedIn(true);
    addNotification({
      title: 'Startup Registered!',
      message: `Welcome ${startupName} to Linkedeal matching platform. Add your first project to receive AI scores.`,
      type: 'system'
    });

    navigation.replace('Main');
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.loginBackArrow}>
            <Ionicons name="arrow-back" size={24} color="#0F52BA" />
          </TouchableOpacity>

          <View style={styles.loginHeaderGroup}>
            <Text style={styles.authTitle}>Create Founder Account</Text>
            <Text style={styles.authSub}>Register your business to begin connecting with validated investors</Text>
          </View>

          <View style={styles.authForm}>
            <AppInput
              label="Startup Business Name"
              placeholder="e.g. EcoGrid Technologies"
              value={startupName}
              onChangeText={(text) => { setStartupName(text); setErrors(prev => ({ ...prev, startupName: null })); }}
              icon="business-outline"
              error={errors.startupName}
            />

            <AppInput
              label="Founder / CEO Name"
              placeholder="e.g. Jane Doe"
              value={founderName}
              onChangeText={(text) => { setFounderName(text); setErrors(prev => ({ ...prev, founderName: null })); }}
              icon="person-outline"
              error={errors.founderName}
            />

            <AppInput
              label="Corporate Email"
              placeholder="e.g. contact@ecogrid.io"
              value={email}
              onChangeText={(text) => { setEmail(text); setErrors(prev => ({ ...prev, email: null })); }}
              icon="mail-outline"
              keyboardType="email-address"
              error={errors.email}
            />

            <AppInput
              label="Secure Account Password"
              placeholder="••••••••"
              value={password}
              onChangeText={(text) => { setPassword(text); setErrors(prev => ({ ...prev, password: null })); }}
              secureTextEntry
              icon="lock-closed-outline"
              error={errors.password}
            />

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Business Sector / Domain</Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                onPress={() => setShowDomainSelector(true)}
              >
                <Ionicons name="grid-outline" size={20} color="#0F52BA" style={{ marginRight: 10 }} />
                <Text style={styles.dropdownBtnText}>{domain}</Text>
                <Ionicons name="chevron-down" size={20} color="#64748B" style={{ marginLeft: 'auto' }} />
              </TouchableOpacity>
            </View>

            <AppInput
              label="Country / City Headquarter"
              placeholder="e.g. Paris, France"
              value={city}
              onChangeText={(text) => { setCity(text); setErrors(prev => ({ ...prev, city: null })); }}
              icon="location-outline"
              error={errors.city}
            />

            <AppButton
              title="Create Founder Profile"
              onPress={handleRegister}
              style={{ marginTop: 20 }}
            />

            <View style={styles.authSwitchRow}>
              <Text style={styles.authSwitchLabel}>Already registered? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.authSwitchLink}>Login here</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={showDomainSelector} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContainer}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalSheetTitle}>Select Sector Domain</Text>
              <TouchableOpacity onPress={() => setShowDomainSelector(false)}>
                <Ionicons name="close-circle" size={28} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={domains}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.modalSheetItem, domain === item && styles.modalSheetItemActive]}
                  onPress={() => {
                    setDomain(item);
                    setShowDomainSelector(false);
                  }}
                >
                  <Text style={[styles.modalSheetItemText, domain === item && styles.modalSheetItemTextActive]}>{item}</Text>
                  {domain === item && <Ionicons name="checkmark-sharp" size={20} color="#0F52BA" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// 4. HOME DASHBOARD COMPONENT (TAB) 
function HomeTab({ navigation, setActiveTab }) {
  const { profile, totalProjects, avgScore, investorCount, notifications } = useContext(AppContext);
  const activeAlert = notifications.find(n => !n.read) || notifications[0];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.dashboardContainer} showsVerticalScrollIndicator={false}>

        <View style={styles.welcomeBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerGreeting}>Welcome back, founder </Text>
            <Text style={styles.bannerFounderName}>{profile.founder}</Text>
            <Text style={styles.bannerDomainText}>{profile.domain} • {profile.city}</Text>
          </View>
          <TouchableOpacity style={styles.bannerBadgeAvatar} onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.bannerBadgeText}>{profile.name.substring(0, 2).toUpperCase()}</Text>
          </TouchableOpacity>
        </View>

        {activeAlert && (
          <TouchableOpacity
            style={[styles.tickerNotification, { backgroundColor: activeAlert.read ? '#F1F5F9' : '#EFF6FF', borderColor: activeAlert.read ? '#E2E8F0' : '#DBEAFE' }]}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons
              name={activeAlert.type === 'investor' ? 'people' : (activeAlert.type === 'ai' ? 'pulse' : 'notifications')}
              size={18}
              color={activeAlert.type === 'investor' ? '#0F52BA' : '#10B981'}
              style={{ marginRight: 8 }}
            />
            <Text style={[styles.tickerNotificationText, { color: activeAlert.read ? '#475569' : '#1E40AF' }]} numberOfLines={1}>
              {activeAlert.title}: {activeAlert.message}
            </Text>
            <Ionicons name="chevron-forward" size={14} color={activeAlert.read ? '#94A3B8' : '#3B82F6'} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
        )}

        <Text style={styles.sectionHeading}>Business Statistics</Text>
        <View style={styles.statsGridRow}>

          <AppCard style={styles.statsGridCard} onPress={() => setActiveTab('Projects')}>
            <View style={[styles.statsCardIconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="folder-open" size={22} color="#0F52BA" />
            </View>
            <Text style={styles.statsGridCardValue}>{totalProjects}</Text>
            <Text style={styles.statsGridCardLabel}>Active Projects</Text>
          </AppCard>

          <AppCard style={styles.statsGridCard} onPress={() => totalProjects > 0 ? setActiveTab('Projects') : navigation.navigate('AddProject')}>
            <View style={[styles.statsCardIconCircle, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="pulse" size={22} color="#10B981" />
            </View>
            <Text style={styles.statsGridCardValue}>{avgScore > 0 ? `${avgScore}%` : 'N/A'}</Text>
            <Text style={styles.statsGridCardLabel}>AI Average Score</Text>
          </AppCard>

          <AppCard style={styles.statsGridCard} onPress={() => setActiveTab('Investors')}>
            <View style={[styles.statsCardIconCircle, { backgroundColor: '#F5F3FF' }]}>
              <Ionicons name="people-sharp" size={22} color="#8B5CF6" />
            </View>
            <Text style={styles.statsGridCardValue}>{investorCount}</Text>
            <Text style={styles.statsGridCardLabel}>Matching VCs</Text>
          </AppCard>
        </View>

        <AppCard style={styles.dashboardBannerGraphic}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.dashBannerTitle}>Linkedeal AI Scoring v1.1</Text>
            <Text style={styles.dashBannerSub}>Upload your formal business proposal in PDF format to receive instant structural analysis and sector benchmarking score.</Text>
            <AppButton
              title="Launch AI Analysis"
              onPress={() => navigation.navigate('AddProject')}
              type="primary"
              style={{ paddingVertical: 10, alignSelf: 'flex-start', marginTop: 10 }}
              textStyle={{ fontSize: 13 }}
            />
          </View>
          <Ionicons name="hardware-chip-outline" size={80} color="#DBEAFE" style={styles.dashBannerFloatIcon} />
        </AppCard>
      </ScrollView>
    </View>
  );
}

// 7. MY PROJECTS COMPONENT (TAB)
function ProjectsTab({ navigation }) {
  const { projects } = useContext(AppContext);

  const getScoreColor = (score) => {
    if (score >= 90) return '#10B981';
    if (score >= 80) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <View style={styles.listContainer}>
      {projects.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="briefcase-outline" size={64} color="#94A3B8" />
          <Text style={styles.emptyTitle}>No Published Projects</Text>
          <Text style={styles.emptySub}>Get started by uploading your business plan and receiving your AI Score.</Text>
          <AppButton
            title="Create New Project"
            onPress={() => navigation.navigate('AddProject')}
            style={{ marginTop: 20 }}
            icon="add-circle"
          />
        </View>
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listScrollContent}
          renderItem={({ item }) => (
            <AppCard
              style={styles.projectListCard}
              onPress={() => navigation.navigate('ProjectDetails', { projectId: item.id })}
            >
              <View style={styles.projectCardHeader}>
                <Text style={styles.projectCardTitle}>{item.title}</Text>
                <View style={[styles.scoreBadgePill, { backgroundColor: getScoreColor(item.score) + '15' }]}>
                  <Text style={[styles.scoreBadgeText, { color: getScoreColor(item.score) }]}>AI {item.score}</Text>
                </View>
              </View>

              <Text style={styles.projectCardDesc} numberOfLines={2}>{item.description}</Text>

              <View style={styles.projectCardFooter}>
                <View style={styles.projectMetaTag}>
                  <Ionicons name="grid-outline" size={14} color="#64748B" style={{ marginRight: 4 }} />
                  <Text style={styles.projectMetaText}>{item.domain}</Text>
                </View>

                <View style={styles.projectMetaTag}>
                  <Ionicons name="wallet-outline" size={14} color="#64748B" style={{ marginRight: 4 }} />
                  <Text style={styles.projectMetaText}>{item.budget}</Text>
                </View>

                <View style={[styles.statusBadgePill, { backgroundColor: '#EFF6FF' }]}>
                  <Text style={styles.statusBadgeText}>{item.phase}</Text>
                </View>
              </View>
            </AppCard>
          )}
        />
      )}
    </View>
  );
}

// CHAT LIST COMPONENT (TAB)
function ChatTab({ navigation }) {
  const { chats, investors, markChatAsRead } = useContext(AppContext);
  const [search, setSearch] = useState('');

  const getInvestorInfo = (investorId) => {
    return investors.find(i => i.id === investorId) || {};
  };

  const filteredChats = chats.filter(c => {
    const inv = getInvestorInfo(c.investorId);
    return inv.name?.toLowerCase().includes(search.toLowerCase()) ||
      inv.representative?.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <View style={styles.listContainer}>
      <View style={styles.chatSearchBox}>
        <Ionicons name="search" size={18} color="#64748B" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.chatSearchInput}
          placeholder="Search conversation..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {filteredChats.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubble-ellipses-outline" size={64} color="#94A3B8" />
          <Text style={styles.emptyTitle}>No Conversations Active</Text>
          <Text style={styles.emptySub}>
            Startups cannot start messages first on Linkedeal. Request a strategic meeting on investor profiles to unlock chats!
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.chatListScroll}
          renderItem={({ item }) => {
            const inv = getInvestorInfo(item.investorId);
            return (
              <TouchableOpacity
                style={[styles.chatRowItem, item.unread && styles.chatRowItemUnread]}
                onPress={() => {
                  markChatAsRead(item.id);
                  navigation.navigate('ChatScreen', { chatId: item.id });
                }}
                activeOpacity={0.8}
              >
                <View style={[styles.chatRowAvatarCircle, { backgroundColor: inv.logoColor }]}>
                  <Text style={styles.chatRowAvatarText}>{inv.avatar}</Text>
                  <View style={styles.chatActiveGreenDot} />
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.chatRowHeaderRow}>
                    <Text style={styles.chatRowFirmTitle} numberOfLines={1}>{inv.name}</Text>
                    <Text style={styles.chatRowTime}>{item.time}</Text>
                  </View>
                  <Text style={styles.chatRowRepName}>Rep: {inv.representative}</Text>
                  <Text
                    style={[styles.chatRowLastMsg, item.unread && styles.chatRowLastMsgUnread]}
                    numberOfLines={1}
                  >
                    {item.lastMessage}
                  </Text>
                </View>

                {item.unread && <View style={styles.chatUnreadIndicatorDot} />}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

// 11. INTERESTED INVESTORS COMPONENT (TAB)
function InvestorsTab({ navigation }) {
  const { investors, chats, initiateChatFromInvestor, addNotification } = useContext(AppContext);
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [meetingScheduling, setMeetingScheduling] = useState(false);

  const getChatForInvestor = (investorId) => {
    return chats.find(c => c.investorId === investorId);
  };

  const handleScheduleMeeting = (investor) => {
    setMeetingScheduling(true);

    setTimeout(() => {
      setMeetingScheduling(false);
      setSelectedInvestor(null);

      addNotification({
        title: 'Meeting Scheduled!',
        message: `Meeting successfully set up with ${investor.representative} (${investor.name}). Check email.`,
        type: 'system'
      });

      Alert.alert(
        'Meeting Requested',
        `A calendar invitation has been generated. ${investor.representative} has been notified and will review your project shortly.`,
        [{ text: 'Great' }]
      );

      setTimeout(() => {
        const mockInvestorGreeting = `Hi, I accepted your calendar request for ${investor.name}. I reviewed your credentials and would love to dive deeper here.`;
        initiateChatFromInvestor(investor.id, mockInvestorGreeting);

        addNotification({
          title: 'Investor Conversation Started!',
          message: `${investor.representative} from ${investor.name} accepted meeting and initiated chat contact!`,
          type: 'investor'
        });
      }, 4000);

    }, 1200);
  };

  const handleLockedChatPrompt = () => {
    Alert.alert(
      'Investor-First Chat Protocol',
      'Startups cannot start messages first on Linkedeal. Investors must initiate the conversation to guarantee compliance. \n\nTip: Click "Request Strategic Meeting" to show interest and prompt them to contact you!',
      [{ text: 'Understood' }]
    );
  };

  return (
    <View style={styles.listContainer}>
      <FlatList
        data={investors}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listScrollContent}
        renderItem={({ item }) => {
          const associatedChat = getChatForInvestor(item.id);
          const isChatUnlocked = item.chatInitiated && associatedChat;

          return (
            <AppCard style={styles.investorListCard}>
              <View style={styles.investorCardHeader}>
                <View style={[styles.avatarBoxCircle, { backgroundColor: item.logoColor }]}>
                  <Text style={styles.avatarBoxText}>{item.avatar}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.investorFirmName}>{item.name}</Text>
                  <Text style={styles.investorRepName}>Rep: {item.representative}</Text>
                </View>
                <View style={styles.matchBadgePill}>
                  <Ionicons name="flame" size={14} color="#EF4444" style={{ marginRight: 2 }} />
                  <Text style={styles.matchBadgeValue}>{item.matchScore} Match</Text>
                </View>
              </View>

              <Text style={styles.investorBioText} numberOfLines={2}>{item.bio}</Text>

              <View style={styles.dividerLine} />

              <View style={styles.investorCardFooter}>
                <View>
                  <Text style={styles.investorMetricLabel}>INTENDED BUDGET</Text>
                  <Text style={styles.investorMetricValue}>{item.amount}</Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {isChatUnlocked ? (
                    <TouchableOpacity
                      style={[styles.chatBtnCircle, { marginRight: 8 }]}
                      onPress={() => navigation.navigate('ChatScreen', { chatId: associatedChat.id })}
                    >
                      <Ionicons name="chatbubbles" size={20} color="#0F52BA" />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.chatBtnCircle, styles.chatBtnCircleLocked, { marginRight: 8 }]}
                      onPress={handleLockedChatPrompt}
                    >
                      <Ionicons name="lock-closed" size={18} color="#94A3B8" />
                    </TouchableOpacity>
                  )}

                  <AppButton
                    title="View Profile"
                    onPress={() => setSelectedInvestor(item)}
                    type="outline"
                    style={styles.viewProfileBtnInline}
                    textStyle={{ fontSize: 13 }}
                  />
                </View>
              </View>
            </AppCard>
          );
        }}
      />

      {selectedInvestor && (
        <Modal visible={!!selectedInvestor} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.bottomSheetContainer}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalSheetTitle}>Investor Profile</Text>
                <TouchableOpacity onPress={() => setSelectedInvestor(null)}>
                  <Ionicons name="close-circle" size={28} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <ScrollView contentContainerStyle={styles.sheetScrollBody} showsVerticalScrollIndicator={false}>
                <View style={styles.sheetHeroBox}>
                  <View style={[styles.avatarBoxCircleLarge, { backgroundColor: selectedInvestor.logoColor }]}>
                    <Text style={styles.avatarBoxTextLarge}>{selectedInvestor.avatar}</Text>
                  </View>
                  <Text style={styles.sheetFirmTitle}>{selectedInvestor.name}</Text>
                  <Text style={styles.sheetRepLabel}>{selectedInvestor.representative} • Senior Managing Partner</Text>

                  <View style={styles.sheetMatchTag}>
                    <Ionicons name="flame" size={16} color="#EF4444" style={{ marginRight: 4 }} />
                    <Text style={styles.sheetMatchVal}>Match Index: {selectedInvestor.matchScore}</Text>
                  </View>
                </View>

                <View style={styles.sheetSectionBox}>
                  <Text style={styles.sheetSectionHeading}>Firm Overview</Text>
                  <Text style={styles.sheetSectionParagraph}>{selectedInvestor.bio}</Text>
                </View>

                <View style={styles.sheetSplitGrid}>
                  <View style={styles.sheetGridCell}>
                    <Text style={styles.sheetCellLabel}>INVESTMENT TICKETS</Text>
                    <Text style={styles.sheetCellValue}>{selectedInvestor.amount}</Text>
                  </View>
                  <View style={styles.sheetGridCell}>
                    <Text style={styles.sheetCellLabel}>TARGET SECTORS</Text>
                    <Text style={styles.sheetCellValue}>{selectedInvestor.domain}</Text>
                  </View>
                </View>

                <View style={styles.sheetSplitGrid}>
                  <View style={styles.sheetGridCell}>
                    <Text style={styles.sheetCellLabel}>ESG RATINGS FOCUS</Text>
                    <Text style={[styles.sheetCellValue, { color: '#10B981' }]}>AAA Grade</Text>
                  </View>
                  <View style={styles.sheetGridCell}>
                    <Text style={styles.sheetCellLabel}>MATCHING CONFIDENCE</Text>
                    <Text style={styles.sheetCellValue}>98.2% Accurate</Text>
                  </View>
                </View>

                <AppButton
                  title="Request Strategic Meeting"
                  onPress={() => handleScheduleMeeting(selectedInvestor)}
                  style={{ marginTop: 20, marginBottom: 20 }}
                  icon="calendar"
                  loading={meetingScheduling}
                />

                {!selectedInvestor.chatInitiated && (
                  <View style={styles.lockedSheetCallout}>
                    <Ionicons name="lock-closed" size={16} color="#B45309" style={{ marginRight: 6 }} />
                    <Text style={styles.lockedSheetCalloutText}>
                      Conversations must be initiated by investors first. Requesting a meeting notifies them to review your project and open messaging.
                    </Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

// 14. SETTINGS COMPONENT (TAB) — AVEC TRADUCTION
function SettingsTab({ navigation }) {
  const { profile, setProfile, language, setLanguage, setIsLoggedIn } = useContext(AppContext);
  const [founderName, setFounderName] = useState(profile.founder);
  const [email, setEmail] = useState(profile.email);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passFeedback, setPassFeedback] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  // ← Traduction dynamique basée sur la langue active
  const t = translations[language];

  const handleUpdateProfile = () => {
    if (!founderName.trim() || !email.trim()) {
      Alert.alert(t.requiredFields, t.requiredFieldsMsg);
      return;
    }
    setProfileSaving(true);
    setTimeout(() => {
      setProfileSaving(false);
      setProfile(prev => ({
        ...prev,
        founder: founderName,
        email: email
      }));
      Alert.alert(t.profileSaved, t.profileSavedMsg);
    }, 800);
  };

  const handleUpdatePassword = () => {
    if (!oldPassword || !newPassword) {
      setPassFeedback(t.fillPassword);
      return;
    }
    if (newPassword.length < 6) {
      setPassFeedback(t.passwordMin);
      return;
    }

    setPassFeedback(t.passwordChanged);
    setOldPassword('');
    setNewPassword('');
    setTimeout(() => setPassFeedback(''), 3000);
  };

  const handleLogout = () => {
    Alert.alert(
      t.signOutTitle,
      t.signOutMsg,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.confirmLogout,
          style: 'destructive',
          onPress: () => {
            setIsLoggedIn(false);
            navigation.replace('Welcome');
          }
        }
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.detailScrollContent} showsVerticalScrollIndicator={false}>

      <Text style={styles.detailsSectionHeading}>{t.editIdentity}</Text>
      <AppCard style={styles.descriptionCard}>
        <AppInput
          label={t.founderName}
          value={founderName}
          onChangeText={setFounderName}
          icon="person"
        />
        <AppInput
          label={t.corporateEmail}
          value={email}
          onChangeText={setEmail}
          icon="mail"
          keyboardType="email-address"
        />
        <AppButton
          title={t.saveProfile}
          onPress={handleUpdateProfile}
          style={{ marginTop: 10 }}
          loading={profileSaving}
        />
      </AppCard>

      <Text style={styles.detailsSectionHeading}>{t.changeCredentials}</Text>
      <AppCard style={styles.descriptionCard}>
        <AppInput
          label={t.currentPassword}
          placeholder="••••••••"
          secureTextEntry
          value={oldPassword}
          onChangeText={setOldPassword}
          icon="lock-closed"
        />
        <AppInput
          label={t.newPassword}
          placeholder="••••••••"
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
          icon="lock-open"
        />
        {passFeedback ? <Text style={styles.passwordFeedbackText}>{passFeedback}</Text> : null}
        <AppButton
          title={t.updatePassword}
          onPress={handleUpdatePassword}
          type="outline"
          style={{ marginTop: 10 }}
        />
      </AppCard>

      <Text style={styles.detailsSectionHeading}>{t.systemConfig}</Text>
      <AppCard style={styles.descriptionCard}>
        <View style={styles.settingToggleItem}>
          <View>
            <Text style={styles.toggleTitle}>{t.systemLanguage}</Text>
            <Text style={styles.toggleSub}>{t.currently}: {language}</Text>
          </View>
          <View style={styles.languageToggleContainer}>
            <TouchableOpacity
              style={[styles.langSelectBtn, language === 'English' && styles.langSelectBtnActive]}
              onPress={() => setLanguage('English')}
            >
              <Text style={[styles.langSelectBtnText, language === 'English' && styles.langSelectBtnTextActive]}>EN</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langSelectBtn, language === 'French' && styles.langSelectBtnActive]}
              onPress={() => setLanguage('French')}
            >
              <Text style={[styles.langSelectBtnText, language === 'French' && styles.langSelectBtnTextActive]}>FR</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.dividerLine, { marginVertical: 12 }]} />

        <View style={styles.settingToggleItem}>
          <View>
            <Text style={styles.toggleTitle}>{t.security}</Text>
            <Text style={styles.toggleSub}>{t.securitySub}</Text>
          </View>
          <Ionicons name="shield-checkmark" size={24} color="#10B981" />
        </View>
      </AppCard>

      <AppButton
        title={t.signOut}
        onPress={handleLogout}
        type="danger"
        style={{ marginVertical: 30 }}
        icon="log-out-outline"
      />

    </ScrollView>
  );
}

// =========================================================================
// MAIN PORTAL CONTAINER WITH BOTTOM TAB BAR
// =========================================================================

function MainScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('Home');
  const { chats, notifications, language } = useContext(AppContext);

  const unreadChats = chats.filter(c => c.unread).length;
  const unreadNotifs = notifications.filter(n => !n.read).length;

  // ← Traduction dynamique du header
  const t = translations[language];

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'Home':
        return <HomeTab navigation={navigation} setActiveTab={setActiveTab} />;
      case 'Projects':
        return <ProjectsTab navigation={navigation} />;
      case 'Chat':
        return <ChatTab navigation={navigation} />;
      case 'Investors':
        return <InvestorsTab navigation={navigation} />;
      case 'Settings':
        return <SettingsTab navigation={navigation} />;
      default:
        return <HomeTab navigation={navigation} setActiveTab={setActiveTab} />;
    }
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'Home': return t.portal;
      case 'Projects': return t.myProjects;
      case 'Chat': return t.inbox;
      case 'Investors': return t.capital;
      case 'Settings': return t.settings;
      default: return t.portal;
    }
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <AppHeader title={getHeaderTitle()} navigation={navigation} showBack={false} />

      <View style={{ flex: 1 }}>
        {renderActiveTabContent()}
        <TouchableOpacity
          style={styles.chatbotFloat}
          onPress={() => navigation.navigate('Chatbot')}
          activeOpacity={0.85}
        >
          <Ionicons name="chatbubble-ellipses" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.bottomTabBar}>
        <TouchableOpacity style={styles.tabBarItem} onPress={() => setActiveTab('Home')}>
          <Ionicons name={activeTab === 'Home' ? 'home' : 'home-outline'} size={22} color={activeTab === 'Home' ? '#0F52BA' : '#64748B'} />
          <Text style={[styles.tabBarLabel, activeTab === 'Home' && styles.tabBarLabelActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabBarItem} onPress={() => setActiveTab('Projects')}>
          <Ionicons name={activeTab === 'Projects' ? 'briefcase' : 'briefcase-outline'} size={22} color={activeTab === 'Projects' ? '#0F52BA' : '#64748B'} />
          <Text style={[styles.tabBarLabel, activeTab === 'Projects' && styles.tabBarLabelActive]}>Projects</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabBarItem} onPress={() => setActiveTab('Chat')}>
          <View style={styles.tabIconWrapper}>
            <Ionicons name={activeTab === 'Chat' ? 'chatbubbles' : 'chatbubbles-outline'} size={22} color={activeTab === 'Chat' ? '#0F52BA' : '#64748B'} />
            {unreadChats > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{unreadChats}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.tabBarLabel, activeTab === 'Chat' && styles.tabBarLabelActive]}>Messaging</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabBarItem} onPress={() => setActiveTab('Investors')}>
          <Ionicons name={activeTab === 'Investors' ? 'people' : 'people-outline'} size={22} color={activeTab === 'Investors' ? '#0F52BA' : '#64748B'} />
          <Text style={[styles.tabBarLabel, activeTab === 'Investors' && styles.tabBarLabelActive]}>Capital</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabBarItem} onPress={() => setActiveTab('Settings')}>
          <Ionicons name={activeTab === 'Settings' ? 'settings' : 'settings-outline'} size={22} color={activeTab === 'Settings' ? '#0F52BA' : '#64748B'} />
          <Text style={[styles.tabBarLabel, activeTab === 'Settings' && styles.tabBarLabelActive]}>Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// 5. ADD PROJECT SCREEN
function AddProjectScreen({ navigation }) {
  const { projects } = useContext(AppContext);
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState('CleanTech');
  const [budget, setBudget] = useState('');
  const [phase, setPhase] = useState('MVP');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [showDomainSelector, setShowDomainSelector] = useState(false);
  const [showPhaseSelector, setShowPhaseSelector] = useState(false);

  const domains = ['CleanTech', 'SaaS / AI', 'FinTech', 'HealthTech', 'E-Commerce', 'PropTech', 'Other'];
  const phases = ['Idea Stage', 'MVP Completed', 'Pre-Seed / Beta', 'Seed Phase', 'Series A Scale'];

  const handleContinue = () => {
    let newErrors = {};
    if (!title.trim()) newErrors.title = 'Project title is required';
    if (!budget.trim()) newErrors.budget = 'Investment budget target is required';
    if (!description.trim() || description.length < 20) newErrors.description = 'Please enter a description (min 20 chars)';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    navigation.navigate('UploadPDF', {
      projectInfo: {
        title,
        domain,
        budget: budget.startsWith('$') ? budget : `$${budget}`,
        phase,
        description
      }
    });
  };

  if (projects.length >= 1) {
    const existingProject = projects[0];
    return (
      <SafeAreaView style={styles.safeContainer}>
        <ExpoStatusBar style="dark" />
        <AppHeader title="Add New Project" navigation={navigation} showBack={true} />
        <View style={styles.emptyContainer}>
          <View style={[styles.avatarBoxCircleLarge, { backgroundColor: '#FEF3C7', width: 80, height: 80, borderRadius: 40, borderStyle: 'solid' }]}>
            <Ionicons name="alert-circle" size={48} color="#D97706" />
          </View>
          <Text style={[styles.emptyTitle, { textAlign: 'center', marginTop: 16 }]}>Active Project Limit Reached</Text>
          <Text style={[styles.emptySub, { textAlign: 'center', marginTop: 8, marginBottom: 24, lineHeight: 22 }]}>
            Startup accounts on Linkedeal are limited to exactly **one active project** at a time to maintain high-quality investor matches.
          </Text>

          <AppCard style={{ width: '100%', padding: 16, backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderWidth: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>CURRENT ACTIVE PROJECT</Text>
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A', marginTop: 6 }}>{existingProject.title}</Text>
            <Text style={{ fontSize: 13, color: '#0F52BA', fontWeight: '600', marginTop: 4 }}>{existingProject.domain} • AI Score: {existingProject.score}/100</Text>
          </AppCard>

          <AppButton
            title="View Active Project Details"
            onPress={() => navigation.navigate('ProjectDetails', { projectId: existingProject.id })}
            style={{ width: '100%', marginTop: 20 }}
            icon="eye-outline"
          />

          <AppButton
            title="Go Back to Dashboard"
            onPress={() => navigation.goBack()}
            type="outline"
            style={{ width: '100%', marginTop: 10 }}
            icon="arrow-back"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <AppHeader title="Add New Project" navigation={navigation} showBack={true} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollFormContent} keyboardShouldPersistTaps="handled">

          <View style={styles.addProjectProgressRow}>
            <View style={[styles.progressStepLine, { backgroundColor: '#0F52BA' }]} />
            <View style={styles.progressStepLine} />
          </View>
          <Text style={styles.formSectionSub}>Step 1 of 2: Basic Project Parameters</Text>

          <AppInput
            label="Project Title"
            placeholder="e.g. Smart Irrigation System"
            value={title}
            onChangeText={(text) => { setTitle(text); setErrors(prev => ({ ...prev, title: null })); }}
            icon="bulb-outline"
            error={errors.title}
          />

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Business Sector Domain</Text>
            <TouchableOpacity style={styles.dropdownBtn} onPress={() => setShowDomainSelector(true)}>
              <Ionicons name="grid-outline" size={20} color="#0F52BA" style={{ marginRight: 10 }} />
              <Text style={styles.dropdownBtnText}>{domain}</Text>
              <Ionicons name="chevron-down" size={20} color="#64748B" style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
          </View>

          <AppInput
            label="Funding Target Needed"
            placeholder="e.g. $150,000"
            value={budget}
            onChangeText={(text) => { setBudget(text); setErrors(prev => ({ ...prev, budget: null })); }}
            icon="logo-usd"
            keyboardType="numeric"
            error={errors.budget}
          />

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Developmental Project Phase</Text>
            <TouchableOpacity style={styles.dropdownBtn} onPress={() => setShowPhaseSelector(true)}>
              <Ionicons name="analytics-outline" size={20} color="#0F52BA" style={{ marginRight: 10 }} />
              <Text style={styles.dropdownBtnText}>{phase}</Text>
              <Ionicons name="chevron-down" size={20} color="#64748B" style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Elevator Pitch Description (Min 20 characters)</Text>
            <View style={[styles.textAreaWrapper, errors.description && styles.inputWrapperError]}>
              <TextInput
                style={styles.textAreaInput}
                placeholder="Give investors a clear, detailed picture of the problem you are solving, your business model, and operational milestones..."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={5}
                value={description}
                onChangeText={(text) => { setDescription(text); setErrors(prev => ({ ...prev, description: null })); }}
              />
            </View>
            {errors.description && <Text style={styles.inputErrorText}>{errors.description}</Text>}
          </View>

          <AppButton
            title="Continue to Document Upload"
            onPress={handleContinue}
            style={{ marginTop: 15, marginBottom: 40 }}
            icon="arrow-forward-outline"
          />

        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={showDomainSelector} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContainer}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalSheetTitle}>Select Sector Domain</Text>
              <TouchableOpacity onPress={() => setShowDomainSelector(false)}>
                <Ionicons name="close-circle" size={28} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={domains}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.modalSheetItem, domain === item && styles.modalSheetItemActive]}
                  onPress={() => { setDomain(item); setShowDomainSelector(false); }}
                >
                  <Text style={[styles.modalSheetItemText, domain === item && styles.modalSheetItemTextActive]}>{item}</Text>
                  {domain === item && <Ionicons name="checkmark-sharp" size={20} color="#0F52BA" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showPhaseSelector} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContainer}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalSheetTitle}>Select Developmental Phase</Text>
              <TouchableOpacity onPress={() => setShowPhaseSelector(false)}>
                <Ionicons name="close-circle" size={28} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={phases}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.modalSheetItem, phase === item && styles.modalSheetItemActive]}
                  onPress={() => { setPhase(item); setShowPhaseSelector(false); }}
                >
                  <Text style={[styles.modalSheetItemText, phase === item && styles.modalSheetItemTextActive]}>{item}</Text>
                  {phase === item && <Ionicons name="checkmark-sharp" size={20} color="#0F52BA" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// 6. UPLOAD PDF SCREEN
function UploadPDFScreen({ navigation, route }) {
  const { addProject, addNotification } = useContext(AppContext);
  const { projectInfo } = route.params;

  const [fakeFile, setFakeFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzeProgress, setAnalyzeProgress] = useState(0);

  const triggerFakeFileSelection = () => {
    setUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          setFakeFile({
            name: `${projectInfo.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_business_plan.pdf`,
            size: '2.4 MB'
          });
          return 100;
        }
        return prev + 20;
      });
    }, 150);
  };

  const handleAIAnalysis = () => {
    if (!fakeFile) {
      Alert.alert('File Required', 'Please choose a business plan PDF to upload first.');
      return;
    }

    setAnalyzing(true);
    setAnalyzeProgress(0);

    const interval = setInterval(() => {
      setAnalyzeProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);

          const genScore = Math.floor(Math.random() * (95 - 85 + 1)) + 85;
          let strengths = [];
          let weaknesses = [];
          let recommendations = [];

          if (projectInfo.domain.includes('CleanTech')) {
            strengths = [
              'Clear ESG carbon-offset reduction projections',
              'Strong compliance alignment with international green standards',
              'Validated pilot results yielding strong cost savings'
            ];
            weaknesses = [
              'Significant initial capital required for industrial scaling',
              'Long legislative utility verification cycles'
            ];
            recommendations = [
              'Utilize regional state grant ecosystems to fund hardware research.',
              'Pitch to impact-first private ESG equity funds.',
              'Expand commercial customer trials to reduce early grid risks.'
            ];
          } else if (projectInfo.domain.includes('SaaS') || projectInfo.domain.includes('AI')) {
            strengths = [
              'Outstanding operating margin scalability (>80%)',
              'Strong lock-in factor through proprietary vector data layers',
              'Short immediate self-serve onboarding cycles'
            ];
            weaknesses = [
              'Intense enterprise software general market competition',
              'Early risk of transactional client churn'
            ];
            recommendations = [
              'Build robust API pipelines directly into dominant customer ERPs.',
              'Introduce multi-year enterprise license incentives to reduce churn.',
              'Design modular utility features for mid-sized manufacturers.'
            ];
          } else if (projectInfo.domain.includes('FinTech')) {
            strengths = [
              'Highly structured transaction-commission model',
              'Direct reduction in operational transaction friction',
              'Scales easily across secondary monetary markets'
            ];
            weaknesses = [
              'Extremely high central banking licensing regulatory friction',
              'Heightened financial security and compliance liabilities'
            ];
            recommendations = [
              'Partner with fully licensed regional banks to accelerate pilot rollout.',
              'Prioritize strict security audits before final VC engagement.',
              'Target initial micro-business segments to validate liquidity.'
            ];
          } else {
            strengths = [
              'Clear customer pain point resolution metrics',
              'Experienced core engineering operations capability',
              'Strong organic search-ranking referral loops'
            ];
            weaknesses = [
              'Relatively low immediate technological barriers to entry',
              'Dependent on high marketing channel spend to grow initial footprint'
            ];
            recommendations = [
              'Establish exclusive operational distribution agreements.',
              'Leverage automated viral features inside core user actions.',
              'Run small micro-influencer referral campaigns to limit CAC.'
            ];
          }

          const finalProject = {
            id: `proj-${Date.now()}`,
            ...projectInfo,
            score: genScore,
            status: 'AI Verified',
            pdfName: fakeFile.name,
            strengths,
            weaknesses,
            recommendations
          };

          addProject(finalProject);

          addNotification({
            title: 'AI Analysis Complete!',
            message: `Your project ${projectInfo.title} completed scanning. Quality score: ${genScore}/100.`,
            type: 'ai'
          });

          setAnalyzing(false);
          navigation.navigate('AIScore', { project: finalProject });

          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <AppHeader title="Upload Pitch Document" navigation={navigation} showBack={true} />

      <View style={styles.uploadMainWrapper}>
        <View style={styles.addProjectProgressRow}>
          <View style={[styles.progressStepLine, { backgroundColor: '#0F52BA' }]} />
          <View style={[styles.progressStepLine, { backgroundColor: '#0F52BA' }]} />
        </View>
        <Text style={styles.formSectionSub}>Step 2 of 2: Upload Business Plan PDF</Text>

        <View style={styles.uploadBody}>
          <Text style={styles.uploadHeaderTitle}>AI Scoring Proposal Scanner</Text>
          <Text style={styles.uploadHeaderSub}>
            Linkedeal utilizes structural natural language processing models to index and score your startup proposal based on feasibility, scalability, and target market sizing.
          </Text>

          <TouchableOpacity
            style={[
              styles.dropzoneContainer,
              fakeFile && styles.dropzoneContainerSelected,
              uploading && styles.dropzoneContainerUploading
            ]}
            onPress={triggerFakeFileSelection}
            disabled={uploading || analyzing}
          >
            {uploading ? (
              <View style={styles.loaderCenter}>
                <Ionicons name="cloud-upload" size={48} color="#0F52BA" />
                <Text style={styles.uploadStateTitle}>Uploading File to Server...</Text>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${uploadProgress}%` }]} />
                </View>
                <Text style={styles.progressPercent}>{uploadProgress}%</Text>
              </View>
            ) : fakeFile ? (
              <View style={styles.loaderCenter}>
                <Ionicons name="document-text" size={54} color="#10B981" />
                <Text style={styles.uploadedFileName} numberOfLines={1}>{fakeFile.name}</Text>
                <Text style={styles.uploadedFileSize}>{fakeFile.size} • Uploaded Successfully</Text>
                <TouchableOpacity style={styles.removeFileBtn} onPress={() => setFakeFile(null)}>
                  <Text style={styles.removeFileBtnText}>Change Document</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.loaderCenter}>
                <Ionicons name="cloud-upload-outline" size={54} color="#0F52BA" />
                <Text style={styles.uploadStateTitle}>Select Business Plan PDF</Text>
                <Text style={styles.uploadStateSub}>Tap here to select mock business_plan.pdf</Text>
                <View style={styles.fakePdfBtnTag}>
                  <Text style={styles.fakePdfBtnTagText}>PDF Target Format Only</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>

          <AppButton
            title="Perform Linkedeal AI Analysis"
            onPress={handleAIAnalysis}
            style={{ marginTop: 25 }}
            icon="hardware-chip-outline"
            disabled={!fakeFile || uploading || analyzing}
          />

          <AppButton
            title="Cancel"
            onPress={() => navigation.goBack()}
            type="outline"
            style={{ marginTop: 10 }}
            disabled={uploading || analyzing}
          />
        </View>
      </View>

      {analyzing && (
        <Modal visible={analyzing} transparent animationType="fade">
          <View style={styles.fullScanningOverlay}>
            <View style={styles.scannerPanel}>
              <ActivityIndicator size="large" color="#0F52BA" />
              <Text style={styles.scannerTitle}>Linkedeal AI Scoring System</Text>
              <Text style={styles.scannerSub}>Evaluating proposal metrics, checking regulatory alignment, and assessing target market financial models...</Text>

              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${analyzeProgress}%` }]} />
              </View>
              <Text style={styles.scannerProgressText}>{analyzeProgress}% Complete</Text>

              <View style={styles.liveConsoleLogBox}>
                <Text style={styles.consoleText}>[SYSTEM] Opening index file: {fakeFile.name}</Text>
                {analyzeProgress > 20 && <Text style={styles.consoleText}>[METRICS] Parsing executive summary structure...</Text>}
                {analyzeProgress > 50 && <Text style={styles.consoleText}>[AI] Generating customized strengths & weaknesses...</Text>}
                {analyzeProgress > 80 && <Text style={styles.consoleText}>[SCORES] Calibrating VC interest match score...</Text>}
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

// 8. PROJECT DETAILS SCREEN
function ProjectDetailsScreen({ navigation, route }) {
  const { projects } = useContext(AppContext);
  const { projectId } = route.params;

  const project = projects.find(p => p.id === projectId);

  if (!project) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        <AppHeader title="Project Details" navigation={navigation} showBack={true} />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Project Not Found</Text>
          <AppButton title="Go Back" onPress={() => navigation.goBack()} style={{ marginTop: 20 }} />
        </View>
      </SafeAreaView>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 90) return '#10B981';
    if (score >= 80) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <AppHeader title={project.title} navigation={navigation} showBack={true} />

      <ScrollView contentContainerStyle={styles.detailScrollContent} showsVerticalScrollIndicator={false}>

        <AppCard style={styles.detailsHeroCard}>
          <View style={styles.detailsHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailsTitle}>{project.title}</Text>
              <Text style={styles.detailsDomainText}>{project.domain} • {project.phase}</Text>
            </View>
            <TouchableOpacity
              style={styles.detailsScoreBox}
              onPress={() => navigation.navigate('AIScore', { project })}
            >
              <Text style={[styles.detailsScoreVal, { color: getScoreColor(project.score) }]}>{project.score}</Text>
              <Text style={styles.detailsScoreLabel}>AI SCORE</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dividerLine} />

          <View style={styles.detailsGridRow}>
            <View style={styles.detailsGridCol}>
              <Text style={styles.detailsColLabel}>TARGET BUDGET</Text>
              <Text style={styles.detailsColValue}>{project.budget}</Text>
            </View>
            <View style={styles.detailsGridCol}>
              <Text style={styles.detailsColLabel}>STATUS</Text>
              <View style={styles.verifiedTagRow}>
                <Ionicons name="checkmark-circle" size={16} color="#10B981" style={{ marginRight: 4 }} />
                <Text style={styles.verifiedTagText}>{project.status}</Text>
              </View>
            </View>
          </View>
        </AppCard>

        <Text style={styles.detailsSectionHeading}>Project Abstract</Text>
        <AppCard style={styles.descriptionCard}>
          <Text style={styles.descriptionParagraph}>{project.description}</Text>

          {project.pdfName && (
            <View style={styles.pdfFileAttachedRow}>
              <Ionicons name="document-text" size={24} color="#0F52BA" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.pdfNameLabel} numberOfLines={1}>{project.pdfName}</Text>
                <Text style={styles.pdfSizeLabel}>Pitch Document (Indexed)</Text>
              </View>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            </View>
          )}
        </AppCard>

        <View style={styles.previewHeadingRow}>
          <Text style={styles.detailsSectionHeading}>AI Analysis Preview</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AIScore', { project })}>
            <Text style={styles.previewHeadingLink}>Full AI Report</Text>
          </TouchableOpacity>
        </View>

        <AppCard style={styles.previewAssessmentCard}>
          <View style={styles.previewIndicatorRow}>
            <Ionicons name="trending-up" size={20} color="#10B981" style={{ marginRight: 8 }} />
            <Text style={styles.previewIndicatorTitle}>Key Core Strength</Text>
          </View>
          <Text style={styles.previewIndicatorValue}>{project.strengths[0]}</Text>

          <View style={[styles.dividerLine, { marginVertical: 12 }]} />

          <View style={styles.previewIndicatorRow}>
            <Ionicons name="alert-circle" size={20} color="#F59E0B" style={{ marginRight: 8 }} />
            <Text style={styles.previewIndicatorTitle}>Primary Vulnerability</Text>
          </View>
          <Text style={styles.previewIndicatorValue}>{project.weaknesses[0]}</Text>
        </AppCard>

        <View style={styles.detailsActionButtonsContainer}>
          <AppButton
            title="Edit Project Details"
            onPress={() => navigation.navigate('EditProject', { projectId: project.id })}
            type="outline"
            style={{ flex: 1, marginRight: 10 }}
            icon="create-outline"
          />
          <AppButton
            title="Full AI Insights"
            onPress={() => navigation.navigate('AIScore', { project })}
            style={{ flex: 1 }}
            icon="pulse"
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// 9. AI SCORE SCREEN
function AIScoreScreen({ navigation, route }) {
  const { project } = route.params;
  const [activeTab, setActiveTab] = useState('strengths');

  const getScoreGrade = (score) => {
    if (score >= 90) return { title: 'Exceptional Proposal', desc: 'Highly scalable architecture, addressing immediate pain points with sound unit economics.', color: '#10B981' };
    if (score >= 80) return { title: 'Solid Match Potential', desc: 'Strong core concept, requires minor strategic optimization on distribution or risk hedges.', color: '#F59E0B' };
    return { title: 'Needs Development', desc: 'Concept requires structural improvements regarding competitive barriers or customer lifetime value metrics.', color: '#EF4444' };
  };

  const grade = getScoreGrade(project.score);

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <AppHeader title="Linkedeal AI Evaluation" navigation={navigation} showBack={true} />

      <ScrollView contentContainerStyle={styles.aiReportContainer} showsVerticalScrollIndicator={false}>

        <AppCard style={styles.radialScoreHero}>
          <Text style={styles.radialScoreTopTitle}>BENCHMARK QUALITY REPORT</Text>

          <View style={[styles.radialCircleBorder, { borderColor: grade.color }]}>
            <Text style={[styles.radialCircleValueText, { color: grade.color }]}>{project.score}</Text>
            <Text style={styles.radialCircleLabelText}>Percentile</Text>
          </View>

          <Text style={[styles.gradeHeaderTitle, { color: grade.color }]}>{grade.title}</Text>
          <Text style={styles.gradeHeaderDesc}>{grade.desc}</Text>
        </AppCard>

        <View style={styles.tabButtonGroupContainer}>
          <TouchableOpacity
            style={[styles.tabButtonElement, activeTab === 'strengths' && styles.tabButtonElementActive]}
            onPress={() => setActiveTab('strengths')}
          >
            <Ionicons name="trending-up" size={18} color={activeTab === 'strengths' ? '#FFFFFF' : '#64748B'} style={{ marginRight: 4 }} />
            <Text style={[styles.tabButtonElementText, activeTab === 'strengths' && styles.tabButtonElementTextActive]}>Strengths</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButtonElement, activeTab === 'weaknesses' && styles.tabButtonElementActive]}
            onPress={() => setActiveTab('weaknesses')}
          >
            <Ionicons name="alert-circle" size={18} color={activeTab === 'weaknesses' ? '#FFFFFF' : '#64748B'} style={{ marginRight: 4 }} />
            <Text style={[styles.tabButtonElementText, activeTab === 'weaknesses' && styles.tabButtonElementTextActive]}>Weaknesses</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButtonElement, activeTab === 'recommendations' && styles.tabButtonElementActive]}
            onPress={() => setActiveTab('recommendations')}
          >
            <Ionicons name="bulb" size={18} color={activeTab === 'recommendations' ? '#FFFFFF' : '#64748B'} style={{ marginRight: 4 }} />
            <Text style={[styles.tabButtonElementText, activeTab === 'recommendations' && styles.tabButtonElementTextActive]}>Action Plan</Text>
          </TouchableOpacity>
        </View>

        <AppCard style={styles.tabReportCard}>
          {activeTab === 'strengths' && (
            <View>
              <Text style={styles.tabCardInsideHeading}>Core Advantages Assessed</Text>
              {project.strengths.map((str, idx) => (
                <View key={idx} style={styles.bulletItemRow}>
                  <View style={[styles.bulletPointDot, { backgroundColor: '#10B981' }]} />
                  <Text style={styles.bulletItemText}>{str}</Text>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'weaknesses' && (
            <View>
              <Text style={styles.tabCardInsideHeading}>Potential Pitfalls</Text>
              {project.weaknesses.map((weak, idx) => (
                <View key={idx} style={styles.bulletItemRow}>
                  <View style={[styles.bulletPointDot, { backgroundColor: '#F59E0B' }]} />
                  <Text style={styles.bulletItemText}>{weak}</Text>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'recommendations' && (
            <View>
              <Text style={styles.tabCardInsideHeading}>Strategic Action Points</Text>
              {project.recommendations.map((rec, idx) => (
                <View key={idx} style={styles.bulletItemRow}>
                  <View style={[styles.bulletPointDot, { backgroundColor: '#0F52BA' }]} />
                  <Text style={styles.bulletItemText}>{rec}</Text>
                </View>
              ))}
            </View>
          )}
        </AppCard>

        <AppButton
          title="Return to Portal"
          onPress={() => navigation.popTo('Main')}
          type="outline"
          style={{ marginVertical: 20 }}
          icon="home-outline"
        />

      </ScrollView>
    </SafeAreaView>
  );
}

// 10. EDIT PROJECT SCREEN
function EditProjectScreen({ navigation, route }) {
  const { projects, updateProject, deleteProject } = useContext(AppContext);
  const { projectId } = route.params;

  const project = projects.find(p => p.id === projectId);

  const [title, setTitle] = useState(project?.title || '');
  const [domain, setDomain] = useState(project?.domain || 'CleanTech');
  const [budget, setBudget] = useState(project?.budget || '');
  const [phase, setPhase] = useState(project?.phase || 'MVP');
  const [description, setDescription] = useState(project?.description || '');
  const [errors, setErrors] = useState({});
  const [showDomainSelector, setShowDomainSelector] = useState(false);
  const [showPhaseSelector, setShowPhaseSelector] = useState(false);

  const domains = ['CleanTech', 'SaaS / AI', 'FinTech', 'HealthTech', 'E-Commerce', 'PropTech', 'Other'];
  const phases = ['Idea Stage', 'MVP Completed', 'Pre-Seed / Beta', 'Seed Phase', 'Series A Scale'];

  const handleSave = () => {
    let newErrors = {};
    if (!title.trim()) newErrors.title = 'Project title is required';
    if (!budget.trim()) newErrors.budget = 'Budget allocation is required';
    if (!description.trim() || description.length < 20) newErrors.description = 'Please enter a description (min 20 chars)';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const updatedProject = {
      ...project,
      title,
      domain,
      budget: budget.startsWith('$') ? budget : `$${budget}`,
      phase,
      description
    };

    updateProject(updatedProject);
    Alert.alert('Changes Saved', 'Project specifications have been successfully modified.');
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Project Proposal',
      'Are you absolutely sure you want to permanently delete this project? This will clear all AI scores and interested investor data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: () => {
            deleteProject(project.id);
            Alert.alert('Project Deleted', 'Your project proposal has been successfully removed.');
            navigation.popTo('Main');
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <AppHeader title={`Edit: ${project?.title}`} navigation={navigation} showBack={true} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollFormContent} keyboardShouldPersistTaps="handled">

          <Text style={styles.formSectionSub}>Modify Project Specifications</Text>

          <AppInput
            label="Project Title"
            value={title}
            onChangeText={(text) => { setTitle(text); setErrors(prev => ({ ...prev, title: null })); }}
            icon="bulb-outline"
            error={errors.title}
          />

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Business Sector Domain</Text>
            <TouchableOpacity style={styles.dropdownBtn} onPress={() => setShowDomainSelector(true)}>
              <Ionicons name="grid-outline" size={20} color="#0F52BA" style={{ marginRight: 10 }} />
              <Text style={styles.dropdownBtnText}>{domain}</Text>
              <Ionicons name="chevron-down" size={20} color="#64748B" style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
          </View>

          <AppInput
            label="Funding Target Needed"
            value={budget}
            onChangeText={(text) => { setBudget(text); setErrors(prev => ({ ...prev, budget: null })); }}
            icon="logo-usd"
            keyboardType="numeric"
            error={errors.budget}
          />

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Developmental Phase</Text>
            <TouchableOpacity style={styles.dropdownBtn} onPress={() => setShowPhaseSelector(true)}>
              <Ionicons name="analytics-outline" size={20} color="#0F52BA" style={{ marginRight: 10 }} />
              <Text style={styles.dropdownBtnText}>{phase}</Text>
              <Ionicons name="chevron-down" size={20} color="#64748B" style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Elevator Pitch Description</Text>
            <View style={[styles.textAreaWrapper, errors.description && styles.inputWrapperError]}>
              <TextInput
                style={styles.textAreaInput}
                multiline
                numberOfLines={5}
                value={description}
                onChangeText={(text) => { setDescription(text); setErrors(prev => ({ ...prev, description: null })); }}
              />
            </View>
            {errors.description && <Text style={styles.inputErrorText}>{errors.description}</Text>}
          </View>

          <AppButton
            title="Save Project Modifications"
            onPress={handleSave}
            style={{ marginTop: 15 }}
            icon="save-outline"
          />

          <AppButton
            title="Delete Project Proposal"
            onPress={handleDelete}
            type="danger"
            style={{ marginTop: 12, marginBottom: 40 }}
            icon="trash-outline"
          />

        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={showDomainSelector} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContainer}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalSheetTitle}>Select Sector Domain</Text>
              <TouchableOpacity onPress={() => setShowDomainSelector(false)}>
                <Ionicons name="close-circle" size={28} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={domains}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.modalSheetItem, domain === item && styles.modalSheetItemActive]}
                  onPress={() => { setDomain(item); setShowDomainSelector(false); }}
                >
                  <Text style={[styles.modalSheetItemText, domain === item && styles.modalSheetItemTextActive]}>{item}</Text>
                  {domain === item && <Ionicons name="checkmark-sharp" size={20} color="#0F52BA" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showPhaseSelector} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheetContainer}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalSheetTitle}>Select Developmental Phase</Text>
              <TouchableOpacity onPress={() => setShowPhaseSelector(false)}>
                <Ionicons name="close-circle" size={28} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={phases}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.modalSheetItem, phase === item && styles.modalSheetItemActive]}
                  onPress={() => { setPhase(item); setShowPhaseSelector(false); }}
                >
                  <Text style={[styles.modalSheetItemText, phase === item && styles.modalSheetItemTextActive]}>{item}</Text>
                  {phase === item && <Ionicons name="checkmark-sharp" size={20} color="#0F52BA" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// CHAT MESSENGER SCREEN
function ChatScreen({ navigation, route }) {
  const { chats, investors, addMessageToChat } = useContext(AppContext);
  const { chatId } = route.params;

  const chat = chats.find(c => c.id === chatId);
  const investor = investors.find(i => i.id === chat?.investorId) || {};
  const [typedMessage, setTypedMessage] = useState('');
  const [isInvestorTyping, setIsInvestorTyping] = useState(false);
  const scrollViewRef = useRef();

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [chat?.messages, isInvestorTyping]);

  const handleSendMessage = () => {
    if (!typedMessage.trim()) return;

    addMessageToChat(chatId, typedMessage.trim(), 'startup');
    const startupSentText = typedMessage.trim();
    setTypedMessage('');

    setIsInvestorTyping(true);
    setTimeout(() => {
      setIsInvestorTyping(false);
      let simulatedResponse = "Sounds very interesting! Let me forward this details to our lead analytical associate and get back to you with calendar slots shortly.";

      if (startupSentText.toLowerCase().includes('schedule') || startupSentText.toLowerCase().includes('time') || startupSentText.toLowerCase().includes('call')) {
        simulatedResponse = "Perfect. I will block this Thursday at 2:00 PM EST. Looking forward to our discussion.";
      } else if (startupSentText.toLowerCase().includes('hello') || startupSentText.toLowerCase().includes('hi')) {
        simulatedResponse = `Yes, hello! Glad we connected here. Tell me a bit more about the technical stack and MVP benchmarks.`;
      }

      addMessageToChat(chatId, simulatedResponse, 'investor');
    }, 2000);
  };

  if (!chat) return null;

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <View style={styles.chatHeader}>
        <TouchableOpacity style={styles.headerBackBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#0F52BA" />
        </TouchableOpacity>

        <View style={[styles.chatHeaderAvatar, { backgroundColor: investor.logoColor }]}>
          <Text style={styles.chatHeaderAvatarText}>{investor.avatar}</Text>
        </View>

        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.chatHeaderName} numberOfLines={1}>{investor.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.activeDotIndicatorSmall} />
            <Text style={styles.chatHeaderSubText}>Active rep: {investor.representative}</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.chatMessengerScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.safetyDisclaimerChat}>
            <Ionicons name="shield-checkmark" size={14} color="#059669" style={{ marginRight: 4 }} />
            <Text style={styles.safetyDisclaimerChatText}>
              Linkedeal matching messenger. Secure compliance logging enabled.
            </Text>
          </View>

          {chat.messages.map((msg) => {
            const isStartup = msg.sender === 'startup';
            return (
              <View
                key={msg.id}
                style={[
                  styles.chatBubbleRow,
                  isStartup ? styles.chatBubbleRowStartup : styles.chatBubbleRowInvestor
                ]}
              >
                <View
                  style={[
                    styles.chatBubbleBase,
                    isStartup ? styles.chatBubbleStartup : styles.chatBubbleInvestor
                  ]}
                >
                  <Text
                    style={[
                      styles.chatBubbleText,
                      isStartup ? styles.chatBubbleTextStartup : styles.chatBubbleTextInvestor
                    ]}
                  >
                    {msg.text}
                  </Text>
                  <Text
                    style={[
                      styles.chatBubbleTime,
                      isStartup ? styles.chatBubbleTimeStartup : styles.chatBubbleTimeInvestor
                    ]}
                  >
                    {msg.time}
                  </Text>
                </View>
              </View>
            );
          })}

          {isInvestorTyping && (
            <View style={styles.chatBubbleRow}>
              <View style={[styles.chatBubbleBase, styles.chatBubbleInvestor, { paddingVertical: 8, paddingHorizontal: 16 }]}>
                <Text style={styles.typingIndicatorText}>{investor.representative} is typing...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.chatInputBar}>
          <TextInput
            style={styles.chatInputText}
            placeholder="Type a message..."
            placeholderTextColor="#94A3B8"
            value={typedMessage}
            onChangeText={setTypedMessage}
            multiline
            maxHeight={80}
          />
          <TouchableOpacity
            style={[styles.chatSendBtn, !typedMessage.trim() && styles.chatSendBtnDisabled]}
            onPress={handleSendMessage}
            disabled={!typedMessage.trim() || isInvestorTyping}
          >
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// =================================================================
function ChatbotScreen({ navigation }) {
const { chatbotMessages, addMessageToChatbot, language } = useContext(AppContext);
const [typedMessage, setTypedMessage] = useState('');
const [isBotTyping, setIsBotTyping] = useState(false);
const [selectedPdf, setSelectedPdf] = useState(null);
const scrollViewRef = useRef();

useEffect(() => {
  setTimeout(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, 100);
}, [chatbotMessages, isBotTyping]);

const handleSelectPDF = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setSelectedPdf({
        uri: asset.uri,
        name: asset.name,
        size: asset.size
      });
    }
  } catch (err) {
    console.log('Error picking document:', err);
    Alert.alert(
      language === 'French' ? 'Erreur de sélection' : 'Selection Error',
      language === 'French'
        ? 'Impossible de sélectionner le document PDF.'
        : 'Failed to select PDF document.'
    );
  }
};

const handleSendMessage = (textToSend) => {
  const text = textToSend || typedMessage;
  if (!text.trim() && !selectedPdf) return;

  const attachedPdf = selectedPdf;
  let messageText = text.trim();

  if (!messageText && attachedPdf) {
    messageText = language === 'French'
      ? `📄 Fichier PDF attaché : ${attachedPdf.name}`
      : `📄 Attached PDF file: ${attachedPdf.name}`;
  }

  // Call addMessageToChatbot with text and pdf attachment properties
  addMessageToChatbot(
    messageText,
    'startup',
    attachedPdf?.name,
    attachedPdf ? formatBytes(attachedPdf.size) : undefined,
    attachedPdf?.uri
  );

  setTypedMessage('');
  setSelectedPdf(null);
  setIsBotTyping(true);

  setTimeout(() => {
    setIsBotTyping(false);
    let reply = "";
    const query = text.toLowerCase();

    if (attachedPdf) {
      // High-end PDF document feedback response
      if (language === 'French') {
        reply = `Analyse de votre Pitch PDF **"${attachedPdf.name}"** effectuée avec succès. ✨\n\nQualité globale estimée : **88/100** (Excellent potentiel)\n\n🟢 **Points forts identifiés :**\n- Modèle de revenus et d'exploitation extrêmement clair.\n- Volume et potentiel du marché cible (TAM) bien quantifiés.\n- Proposition de valeur structurée avec pertinence.\n\n⚠️ **Pistes d'optimisation stratégiques :**\n1. **Intégrez des critères ESG** : Les investisseurs de premier plan sur Linkedeal (comme *Vertex Climate Ventures*) exigent des données d'impact mesurables (ex. réduction CO2).\n2. **Ventilez le capital demandé** : Précisez par des pourcentages clairs comment les fonds seront alloués (ex. 40% R&D, 30% Commercial, 30% Recrutement).\n\n*Souhaitez-vous que je simule une question de comité d'investissement sur ce document ?*`;
      } else {
        reply = `Analysis of your Pitch PDF **"${attachedPdf.name}"** completed successfully. ✨\n\nEstimated global quality score: **88/100** (Excellent potential)\n\n🟢 **Key Strengths Identified:**\n- Highly structured and clear revenue/operating model.\n- Target market size (TAM/SAM) well quantified and realistic.\n- Value proposition is defined with direct relevance.\n\n⚠️ **Strategic Optimization Tips:**\n1. **Incorporate ESG standards**: Climate-first VCs on Linkedeal look for concrete, measurable environmental and resource-efficiency metrics.\n2. **Funding Allocation**: Break down exactly how you will spend the capital in percentages (e.g. 40% Product R&D, 30% Marketing/CAC, 30% Talent Acquisition).\n\n*Would you like me to simulate a challenging VC investment committee question based on this document?*`;
      }
    } else {
      // Standard queries
      if (language === 'French') {
        if (query.includes('score') || query.includes('évaluation') || query.includes('évaluer') || query.includes('améliorer')) {
          reply = "Pour améliorer votre Score d'Évaluation IA :\n\n1. Présentez un modèle commercial clair et hautement évolutif.\n2. Identifiez vos barrières technologiques ou avantages exclusifs.\n3. Fournissez des projections financières réalistes et bien structurées.\n\nVous pouvez modifier les détails de votre projet actif à tout moment pour relancer l'analyse !";
        } else if (query.includes('invest') || query.includes('investisseur') || query.includes('capital') || query.includes('vc') || query.includes('rencontrer')) {
          reply = "Linkedeal vous met automatiquement en correspondance avec des investisseurs adaptés à votre secteur et à votre cible.\n\nAllez dans l'onglet 'Capital', choisissez un investisseur, puis cliquez sur 'Request Strategic Meeting'. Cela lui enverra une invitation et débloquera votre chat direct !";
        } else if (query.includes('pitch') || query.includes('pdf') || query.includes('document') || query.includes('plan')) {
          reply = "Votre plan d'affaires PDF doit inclure une proposition de valeur forte, une étude de marché claire (TAM/SAM/SOM), une feuille de route produit et l'allocation des fonds demandés. Importez-le lors de la création de projet.";
        } else if (query.includes('esg') || query.includes('vert') || query.includes('climat') || query.includes('carbone')) {
          reply = "De nombreux VCs sur Linkedeal (comme Vertex Climate Ventures) se concentrent sur les critères ESG. Mettez en avant l'impact environnemental, l'optimisation des ressources et la réduction d'empreinte carbone.";
        } else if (query.includes('bonjour') || query.includes('salut') || query.includes('hello')) {
          reply = "Bonjour fondateur ! 👋 Je suis ravi de vous aider. Posez-moi vos questions sur le financement, la préparation de pitch ou les investisseurs.";
        } else {
          reply = "C'est une excellente question ! En tant que conseiller IA, je vous recommande de soigner vos indicateurs de traction client et vos coûts d'acquisition. Je peux aussi vous donner des conseils sur la structure de votre pitch deck.";
        }
      } else {
        if (query.includes('score') || query.includes('evaluation') || query.includes('evaluate') || query.includes('improve')) {
          reply = "To improve your AI Evaluation Score:\n\n1. Present a clear, highly scalable SaaS or HaaS business model.\n2. Detail your competitive barriers (IP, proprietary data, exclusive tech).\n3. Provide realistic, data-backed financial forecasts and milestones.\n\nYou can edit your active project specifications anytime to trigger a new scan!";
        } else if (query.includes('invest') || query.includes('investior') || query.includes('investor') || query.includes('capital') || query.includes('vc') || query.includes('meet')) {
          reply = "Linkedeal matches you automatically with active VCs based on your sector focus and budget target.\n\nNavigate to the 'Capital' tab, select an investor profile, and tap 'Request Strategic Meeting'. This notifies the representative and unlocks your mutual direct chat inbox!";
        } else if (query.includes('pitch') || query.includes('pdf') || query.includes('document') || query.includes('plan')) {
          reply = "Your pitch business plan PDF should cover your problem/solution fit, market sizing (TAM/SAM/SOM), product milestone roadmap, and clear funding allocations. Upload it during the project creation wizard.";
        } else if (query.includes('esg') || query.includes('green') || query.includes('climate') || query.includes('carbon')) {
          reply = "ESG compliance is a major matching metric on Linkedeal. Highlight measurable metrics like carbon-offset potential, resource efficiency, and sustainable supply chains to attract climate-first VCs.";
        } else if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
          reply = "Hello founder! 👋 I am ready to support your venture fundraising journey. Ask me any question about the platform, pitching, or securing investment.";
        } else {
          reply = "That's a vital question! As your AI Co-pilot, I recommend focusing on demonstrating clear early customer traction metrics and solid unit economics to capture VC attention. Let me know if you want pitch structure tips!";
        }
      }
    }

    addMessageToChatbot(reply, 'bot');
  }, 2000);
};

const suggestions = language === 'French' ? [
  { label: "💡 Améliorer mon score IA", query: "Comment améliorer mon score IA ?" },
  { label: "📈 Matcher des investisseurs", query: "Comment matcher avec des investisseurs ?" },
  { label: "📋 Conseils pour le pitch", query: "Quels sont les indispensables du pitch PDF ?" },
  { label: "🌱 Critères ESG", query: "Comment intégrer les critères ESG ?" }
] : [
  { label: "💡 Improve my AI score", query: "How can I improve my AI score?" },
  { label: "📈 Match with VCs", query: "How do I match and start chats with VCs?" },
  { label: "📋 Pitch deck essentials", query: "What are the essentials for my business plan PDF?" },
  { label: "🌱 ESG standards", query: "How do ESG metrics impact my matchmaking?" }
];

return (
  <SafeAreaView style={styles.safeContainer}>
    <ExpoStatusBar style="dark" />
    <View style={styles.chatHeader}>
      <TouchableOpacity style={styles.headerBackBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#0F52BA" />
      </TouchableOpacity>

      <View style={[styles.chatHeaderAvatar, { backgroundColor: '#1E293B' }]}>
        <Ionicons name="hardware-chip" size={20} color="#10B981" />
      </View>

      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.chatHeaderName}>Linkedeal AI Co-Pilot</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.activeDotIndicatorSmall} />
          <Text style={styles.chatHeaderSubText}>Active Assistant • Online</Text>
        </View>
      </View>
    </View>

    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={[styles.chatMessengerScroll, { paddingBottom: 16 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.safetyDisclaimerChat, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
          <Ionicons name="sparkles" size={14} color="#0F52BA" style={{ marginRight: 4 }} />
          <Text style={[styles.safetyDisclaimerChatText, { color: '#1E40AF' }]}>
            {language === 'French' ? "Conseils stratégiques automatisés pour fondateurs." : "Automated venture advisory session."}
          </Text>
        </View>

        {chatbotMessages.map((msg) => {
          const isStartup = msg.sender === 'startup';
          return (
            <View
              key={msg.id}
              style={[
                styles.chatBubbleRow,
                isStartup ? styles.chatBubbleRowStartup : styles.chatBubbleRowInvestor
              ]}
            >
              <View
                style={[
                  styles.chatBubbleBase,
                  isStartup ? styles.chatBubbleStartup : styles.chatBubbleInvestor
                ]}
              >
                {msg.pdfName && (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => Alert.alert(
                      language === 'French' ? 'Visualiseur PDF' : 'PDF Viewer',
                      `${language === 'French' ? 'Ouverture du document' : 'Opening document'} : ${msg.pdfName}`
                    )}
                    style={[
                      styles.pdfCardInBubble,
                      isStartup ? styles.pdfCardInBubbleStartup : styles.pdfCardInBubbleBot
                    ]}
                  >
                    <Ionicons name="document-text" size={24} color={isStartup ? '#FFFFFF' : '#EF4444'} style={{ marginRight: 8 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pdfCardTitle, isStartup ? styles.pdfCardTitleStartup : styles.pdfCardTitleBot]} numberOfLines={1}>
                        {msg.pdfName}
                      </Text>
                      {msg.pdfSize && (
                        <Text style={[styles.pdfCardSubtitle, isStartup ? styles.pdfCardSubtitleStartup : styles.pdfCardSubtitleBot]}>
                          {msg.pdfSize}
                        </Text>
                      )}
                    </View>
                    <Ionicons name="eye-outline" size={16} color={isStartup ? '#93C5FD' : '#0F52BA'} style={{ marginLeft: 6 }} />
                  </TouchableOpacity>
                )}
                <Text
                  style={[
                    styles.chatBubbleText,
                    isStartup ? styles.chatBubbleTextStartup : styles.chatBubbleTextInvestor
                  ]}
                >
                  {msg.text}
                </Text>
                <Text
                  style={[
                    styles.chatBubbleTime,
                    isStartup ? styles.chatBubbleTimeStartup : styles.chatBubbleTimeInvestor
                  ]}
                >
                  {msg.time}
                </Text>
              </View>
            </View>
          );
        })}

        {isBotTyping && (
          <View style={styles.chatBubbleRow}>
            <View style={[styles.chatBubbleBase, styles.chatBubbleInvestor, { paddingVertical: 8, paddingHorizontal: 16 }]}>
              <Text style={styles.typingIndicatorText}>AI Co-Pilot is drafting response...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={{ backgroundColor: '#F8FAFC', borderTopWidth: 1, borderColor: '#E2E8F0', paddingVertical: 8 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
        >
          {suggestions.map((s, idx) => (
            <TouchableOpacity
              key={idx}
              style={{
                backgroundColor: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#DBEAFE',
                borderRadius: 16,
                paddingVertical: 6,
                paddingHorizontal: 12,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 1,
              }}
              onPress={() => handleSendMessage(s.query)}
              disabled={isBotTyping}
            >
              <Text style={{ fontSize: 12, fontWeight: '600', color: '#0F52BA' }}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Selected PDF Attachment Preview */}
      {selectedPdf && (
        <View style={styles.pdfPreviewBar}>
          <View style={styles.pdfPreviewIconCircle}>
            <Ionicons name="document-text" size={20} color="#0F52BA" />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.pdfPreviewName} numberOfLines={1}>{selectedPdf.name}</Text>
            <Text style={styles.pdfPreviewSize}>{formatBytes(selectedPdf.size)} • Ready to send & scan</Text>
          </View>
          <TouchableOpacity style={styles.pdfPreviewClose} onPress={() => setSelectedPdf(null)}>
            <Ionicons name="close" size={18} color="#64748B" />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.chatInputBar}>
        <TouchableOpacity
          style={styles.chatAttachmentBtn}
          onPress={handleSelectPDF}
          disabled={isBotTyping}
          activeOpacity={0.7}
        >
          <Ionicons name="attach" size={24} color="#0F52BA" />
        </TouchableOpacity>
        <TextInput
          style={styles.chatInputText}
          placeholder={language === 'French' ? "Posez une question ou joignez un PDF..." : "Ask a question or attach a PDF..."}
          placeholderTextColor="#94A3B8"
          value={typedMessage}
          onChangeText={setTypedMessage}
          multiline
          maxHeight={80}
        />
        <TouchableOpacity
          style={[styles.chatSendBtn, !(typedMessage.trim() || selectedPdf) && styles.chatSendBtnDisabled]}
          onPress={() => handleSendMessage()}
          disabled={!(typedMessage.trim() || selectedPdf) || isBotTyping}
        >
          <Ionicons name="send" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  </SafeAreaView>
);
}

// 12. STARTUP PROFILE SCREEN
function StartupProfileScreen({ navigation }) {
  const { profile, totalProjects } = useContext(AppContext);

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <AppHeader title="Corporate Identity" navigation={navigation} showBack={true} />

      <ScrollView contentContainerStyle={styles.detailScrollContent} showsVerticalScrollIndicator={false}>

        <AppCard style={styles.profileHeroCard}>
          <View style={styles.profileHeroAvatarCircle}>
            <Text style={styles.profileHeroAvatarText}>{profile.name.substring(0, 2).toUpperCase()}</Text>
          </View>
          <Text style={styles.profileHeroName}>{profile.name}</Text>
          <Text style={styles.profileHeroDomain}>{profile.domain}</Text>
          <View style={styles.profileHeroLocation}>
            <Ionicons name="location" size={16} color="#64748B" style={{ marginRight: 4 }} />
            <Text style={styles.profileHeroLocationText}>{profile.city}</Text>
          </View>
        </AppCard>

        <Text style={styles.detailsSectionHeading}>Operational Snapshot</Text>
        <View style={styles.statsGridRow}>
          <AppCard style={styles.statsGridCard}>
            <Text style={styles.statsGridCardValue}>{profile.founded}</Text>
            <Text style={styles.statsGridCardLabel}>Year Founded</Text>
          </AppCard>

          <AppCard style={styles.statsGridCard}>
            <Text style={styles.statsGridCardValue}>{profile.employees}</Text>
            <Text style={styles.statsGridCardLabel}>Employees</Text>
          </AppCard>

          <AppCard style={styles.statsGridCard}>
            <Text style={styles.statsGridCardValue}>{totalProjects}</Text>
            <Text style={styles.statsGridCardLabel}>Active Projects</Text>
          </AppCard>
        </View>

        <Text style={styles.detailsSectionHeading}>Founder Credentials</Text>
        <AppCard style={styles.descriptionCard}>
          <View style={styles.metaDetailRow}>
            <Text style={styles.metaDetailLabel}>FOUNDER / CEO</Text>
            <Text style={styles.metaDetailValue}>{profile.founder}</Text>
          </View>
          <View style={styles.dividerLine} />

          <View style={styles.metaDetailRow}>
            <Text style={styles.metaDetailLabel}>CORPORATE EMAIL</Text>
            <Text style={styles.metaDetailValue}>{profile.email}</Text>
          </View>
          <View style={styles.dividerLine} />

          <View style={styles.metaDetailRow}>
            <Text style={styles.metaDetailLabel}>SECTOR DOMAIN</Text>
            <Text style={styles.metaDetailValue}>{profile.domain}</Text>
          </View>
        </AppCard>

        <Text style={styles.detailsSectionHeading}>Company Biography</Text>
        <AppCard style={styles.descriptionCard}>
          <Text style={styles.descriptionParagraph}>{profile.bio}</Text>
        </AppCard>

        <AppButton
          title="Return to Settings to Edit"
          onPress={() => navigation.goBack()}
          type="outline"
          style={{ marginVertical: 20 }}
          icon="settings-outline"
        />

      </ScrollView>
    </SafeAreaView>
  );
}

// 13. NOTIFICATIONS SCREEN
function NotificationsScreen({ navigation }) {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, clearNotifications } = useContext(AppContext);

  const getNotifIcon = (type) => {
    switch (type) {
      case 'investor': return 'people';
      case 'ai': return 'hardware-chip';
      default: return 'notifications';
    }
  };

  const getNotifColor = (type) => {
    switch (type) {
      case 'investor': return '#0F52BA';
      case 'ai': return '#10B981';
      default: return '#8B5CF6';
    }
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ExpoStatusBar style="dark" />
      <AppHeader title="System Alerts" navigation={navigation} showBack={true} showNotif={false} />

      <View style={styles.notificationsHeadingRow}>
        <TouchableOpacity onPress={markAllNotificationsAsRead} disabled={notifications.length === 0}>
          <Text style={[styles.notifActionLink, notifications.length === 0 && styles.notifActionDisabled]}>Mark all read</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={clearNotifications} disabled={notifications.length === 0}>
          <Text style={[styles.notifActionLink, { color: '#EF4444' }, notifications.length === 0 && styles.notifActionDisabled]}>Clear all</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listContainer}>
        {notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-off-outline" size={64} color="#94A3B8" />
            <Text style={styles.emptyTitle}>All Caught Up!</Text>
            <Text style={styles.emptySub}>No active system notifications or matching matches at this time.</Text>
          </View>
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listScrollContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.notifCard, !item.read && styles.notifCardUnread]}
                onPress={() => markNotificationAsRead(item.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.notifIconCircle, { backgroundColor: getNotifColor(item.type) + '15' }]}>
                  <Ionicons name={getNotifIcon(item.type)} size={20} color={getNotifColor(item.type)} />
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.notifMetaRow}>
                    <Text style={[styles.notifTitle, !item.read && styles.notifTitleUnread]}>{item.title}</Text>
                    <Text style={styles.notifTimeText}>{item.time}</Text>
                  </View>
                  <Text style={styles.notifMessageText}>{item.message}</Text>
                </View>

                {!item.read && <View style={styles.unreadDotIndicator} />}
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

// =========================================================================
// NAVIGATION CONTROLLER & ROOT SETUP
// =========================================================================

const Stack = createNativeStackNavigator();

function NavigationFlow() {
  const { isLoggedIn } = useContext(AppContext);

  return (
    <Stack.Navigator
      initialRouteName={isLoggedIn ? "Main" : "Welcome"}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right'
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Main" component={MainScreen} />
      <Stack.Screen name="AddProject" component={AddProjectScreen} />
      <Stack.Screen name="UploadPDF" component={UploadPDFScreen} />
      <Stack.Screen name="ProjectDetails" component={ProjectDetailsScreen} />
      <Stack.Screen name="AIScore" component={AIScoreScreen} />
      <Stack.Screen name="EditProject" component={EditProjectScreen} />
      <Stack.Screen name="ChatScreen" component={ChatScreen} />
      <Stack.Screen name="Chatbot" component={ChatbotScreen} />
      <Stack.Screen name="Profile" component={StartupProfileScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <NavigationFlow />
      </NavigationContainer>
    </AppProvider>
  );
}

// =========================================================================
// STYLESHEET (THEMING SYSTEM)
// =========================================================================

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  scrollFormContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  chatbotFloat: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0F52BA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0F52BA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 999,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  headerBackBtn: {
    padding: 6,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    maxWidth: width * 0.6,
  },
  headerNotifBtn: {
    padding: 6,
    borderRadius: 8,
    position: 'relative',
  },
  headerNotifBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  headerNotifBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 36,
  },
  btnBase: {
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: {
    backgroundColor: '#0F52BA',
    shadowColor: '#0F52BA',
  },
  btnSecondary: {
    backgroundColor: '#F1F5F9',
    shadowColor: '#64748B',
  },
  btnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#0F52BA',
    shadowColor: 'transparent',
    elevation: 0,
  },
  btnDanger: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
  },
  btnDisabled: {
    backgroundColor: '#E2E8F0',
    borderColor: '#E2E8F0',
    shadowColor: 'transparent',
    elevation: 0,
  },
  btnTextBase: {
    fontSize: 16,
    fontWeight: '600',
  },
  btnTextPrimary: { color: '#FFFFFF' },
  btnTextSecondary: { color: '#0F52BA' },
  btnTextOutline: { color: '#0F52BA' },
  btnTextDanger: { color: '#FFFFFF' },
  btnTextDisabled: { color: '#94A3B8' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 16,
  },
  inputContainer: { marginBottom: 20 },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  inputWrapper: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  inputWrapperFocused: { borderColor: '#0F52BA' },
  inputWrapperError: { borderColor: '#EF4444' },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 10,
  },
  inputErrorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
  dropdownBtn: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  dropdownBtnText: { fontSize: 15, color: '#0F172A' },
  textAreaWrapper: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
  },
  textAreaInput: {
    height: 100,
    fontSize: 15,
    color: '#0F172A',
    textAlignVertical: 'top',
  },
  bottomTabBar: {
    height: 62,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
    paddingBottom: Platform.OS === 'ios' ? 12 : 6,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 8,
  },
  tabBarItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabIconWrapper: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  tabBadge: {
    position: 'absolute',
    top: -4,
    right: -10,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: { color: '#FFFFFF', fontSize: 8, fontWeight: '700' },
  tabBarLabel: { fontSize: 10, color: '#64748B', marginTop: 4, fontWeight: '500' },
  tabBarLabelActive: { color: '#0F52BA', fontWeight: '700' },
  safeContainerWelcome: { flex: 1, backgroundColor: '#0A192F' },
  welcomeHeroBg: { flex: 1.2, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  logoRingOuter: {
    width: 90, height: 90, borderRadius: 45,
    borderWidth: 3, borderColor: '#3B82F6',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20, borderStyle: 'dashed',
  },
  logoRingInner: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: '#0F52BA', alignItems: 'center', justifyContent: 'center',
  },
  logoTextChar: { fontSize: 36, color: '#FFFFFF', fontWeight: '900' },
  welcomeBrand: { fontSize: 32, fontWeight: '900', color: '#FFFFFF', letterSpacing: 1.2 },
  welcomeTagline: { fontSize: 16, color: '#93C5FD', marginTop: 8, textAlign: 'center', fontWeight: '500' },
  welcomeBottomCard: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32,
    padding: 32, alignItems: 'stretch',
    shadowColor: '#000000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 5,
  },
  welcomeIntroText: { fontSize: 15, color: '#475569', lineHeight: 22, textAlign: 'center', marginBottom: 28 },
  welcomePrimaryBtn: { marginBottom: 14 },
  welcomeSecondaryBtn: { marginBottom: 24 },
  welcomeFooterText: { color: '#94A3B8', fontSize: 11, textAlign: 'center' },
  loginBackArrow: {
    alignSelf: 'flex-start', padding: 8, borderRadius: 10,
    backgroundColor: '#EFF6FF', marginBottom: 16, marginTop: 20,
  },
  loginHeaderGroup: { marginBottom: 24 },
  authTitle: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  authSub: { fontSize: 15, color: '#64748B', marginTop: 6, lineHeight: 20 },
  authForm: { flex: 1 },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 15 },
  forgotText: { fontSize: 14, color: '#0F52BA', fontWeight: '600' },
  authSwitchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20, marginBottom: 20 },
  authSwitchLabel: { fontSize: 14, color: '#64748B' },
  authSwitchLink: { fontSize: 14, color: '#0F52BA', fontWeight: '700' },
  dashboardContainer: { padding: 16, paddingBottom: 40 },
  welcomeBanner: {
    backgroundColor: '#0F52BA', borderRadius: 20, padding: 20,
    flexDirection: 'row', alignItems: 'center', marginBottom: 16,
    shadowColor: '#0F52BA', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 3,
  },
  bannerGreeting: { color: '#E0F2FE', fontSize: 13, fontWeight: '600', textTransform: 'uppercase' },
  bannerFounderName: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 2 },
  bannerDomainText: { color: '#EFF6FF', fontSize: 13, marginTop: 6 },
  bannerBadgeAvatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginLeft: 12,
  },
  bannerBadgeText: { color: '#0F52BA', fontSize: 18, fontWeight: '800' },
  tickerNotification: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 10, borderWidth: 1, marginBottom: 20,
  },
  tickerNotificationText: { fontSize: 12, fontWeight: '600', maxWidth: width * 0.7 },
  sectionHeading: {
    fontSize: 15, fontWeight: '700', color: '#1E293B',
    marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  statsGridRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statsGridCard: { width: (width - 48) / 3, alignItems: 'center', padding: 10, marginBottom: 0 },
  statsCardIconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statsGridCardValue: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  statsGridCardLabel: { fontSize: 10, color: '#64748B', marginTop: 4, fontWeight: '600', textAlign: 'center' },
  dashboardBannerGraphic: {
    flexDirection: 'row', padding: 20, backgroundColor: '#EFF6FF',
    borderColor: '#DBEAFE', marginTop: 20, position: 'relative', overflow: 'hidden',
  },
  dashBannerTitle: { fontSize: 16, fontWeight: '800', color: '#1E3A8A' },
  dashBannerSub: { fontSize: 12, color: '#3B82F6', marginTop: 6, lineHeight: 16 },
  dashBannerFloatIcon: { position: 'absolute', bottom: -15, right: -10, opacity: 0.8 },
  addProjectProgressRow: { flexDirection: 'row', justifyContent: 'space-between', height: 6, marginBottom: 12 },
  progressStepLine: { flex: 1, height: '100%', backgroundColor: '#E2E8F0', marginHorizontal: 3, borderRadius: 3 },
  formSectionSub: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 20, textTransform: 'uppercase' },
  uploadMainWrapper: { flex: 1, paddingHorizontal: 20, paddingTop: 10 },
  uploadBody: { flex: 1, paddingTop: 10 },
  uploadHeaderTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', textAlign: 'center' },
  uploadHeaderSub: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 8, lineHeight: 18, marginBottom: 24 },
  dropzoneContainer: {
    height: 200, borderWidth: 2, borderColor: '#3B82F6',
    borderStyle: 'dashed', borderRadius: 16, backgroundColor: '#EFF6FF',
    justifyContent: 'center', alignItems: 'center', padding: 16,
  },
  dropzoneContainerSelected: { borderColor: '#10B981', backgroundColor: '#ECFDF5', borderStyle: 'solid' },
  dropzoneContainerUploading: { borderColor: '#93C5FD', backgroundColor: '#FFFFFF' },
  loaderCenter: { alignItems: 'center', width: '100%' },
  uploadStateTitle: { fontSize: 15, fontWeight: '700', color: '#0F52BA', marginTop: 10 },
  uploadStateSub: { fontSize: 12, color: '#64748B', marginTop: 4 },
  fakePdfBtnTag: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DBEAFE',
    borderRadius: 8, paddingVertical: 4, paddingHorizontal: 8, marginTop: 12,
  },
  fakePdfBtnTagText: { fontSize: 11, fontWeight: '600', color: '#0F52BA' },
  uploadedFileName: { fontSize: 15, fontWeight: '700', color: '#065F46', marginTop: 10, maxWidth: '90%' },
  uploadedFileSize: { fontSize: 12, color: '#059669', marginTop: 4 },
  removeFileBtn: {
    marginTop: 12, paddingVertical: 6, paddingHorizontal: 12,
    borderRadius: 8, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#A7F3D0',
  },
  removeFileBtnText: { fontSize: 12, fontWeight: '600', color: '#059669' },
  progressBarBg: { width: '80%', height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, marginTop: 12, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#0F52BA', borderRadius: 4 },
  progressPercent: { fontSize: 12, fontWeight: '700', color: '#0F52BA', marginTop: 6 },
  fullScanningOverlay: {
    flex: 1, backgroundColor: 'rgba(10, 25, 47, 0.95)',
    justifyContent: 'center', alignItems: 'center', padding: 24,
  },
  scannerPanel: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, alignItems: 'center' },
  scannerTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginTop: 16 },
  scannerSub: { fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 18, marginTop: 8, marginBottom: 16 },
  scannerProgressText: { fontSize: 14, fontWeight: '700', color: '#0F52BA', marginTop: 8 },
  liveConsoleLogBox: {
    width: '100%', backgroundColor: '#0F172A', borderRadius: 12,
    padding: 12, marginTop: 20, height: 100,
  },
  consoleText: { color: '#34D399', fontSize: 11, marginBottom: 4 },
  listContainer: { flex: 1 },
  listScrollContent: { padding: 16, paddingBottom: 40 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, marginTop: height * 0.1 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#334155', marginTop: 16 },
  emptySub: { fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: 8, lineHeight: 20, maxWidth: '80%' },
  projectListCard: { padding: 18 },
  projectCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  projectCardTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', flex: 1, marginRight: 10 },
  scoreBadgePill: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8 },
  scoreBadgeText: { fontSize: 12, fontWeight: '700' },
  projectCardDesc: { fontSize: 13, color: '#64748B', lineHeight: 18, marginBottom: 14 },
  projectCardFooter: { flexDirection: 'row', alignItems: 'center' },
  projectMetaTag: { flexDirection: 'row', alignItems: 'center', marginRight: 14 },
  projectMetaText: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  statusBadgePill: { marginLeft: 'auto', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6 },
  statusBadgeText: { fontSize: 10, fontWeight: '700', color: '#0F52BA' },
  detailScrollContent: { padding: 16, paddingBottom: 40 },
  detailsHeroCard: { padding: 20, backgroundColor: '#0F52BA', shadowColor: '#0F52BA', shadowOpacity: 0.12, borderColor: '#0F52BA' },
  detailsHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailsTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  detailsDomainText: { fontSize: 13, color: '#E0F2FE', marginTop: 4 },
  detailsScoreBox: { backgroundColor: '#FFFFFF', width: 60, height: 60, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  detailsScoreVal: { fontSize: 22, fontWeight: '900' },
  detailsScoreLabel: { fontSize: 8, color: '#64748B', fontWeight: '700', marginTop: 2 },
  dividerLine: { height: 1, backgroundColor: 'rgba(226, 232, 240, 0.15)', marginVertical: 16 },
  detailsGridRow: { flexDirection: 'row' },
  detailsGridCol: { flex: 1 },
  detailsColLabel: { fontSize: 10, fontWeight: '700', color: '#EFF6FF', letterSpacing: 0.5 },
  detailsColValue: { fontSize: 15, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  verifiedTagRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  verifiedTagText: { fontSize: 13, fontWeight: '700', color: '#10B981' },
  detailsSectionHeading: { fontSize: 14, fontWeight: '800', color: '#475569', marginTop: 20, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  descriptionCard: { padding: 16 },
  descriptionParagraph: { fontSize: 14, color: '#334155', lineHeight: 22 },
  pdfFileAttachedRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE',
    borderRadius: 12, padding: 12, marginTop: 16,
  },
  pdfNameLabel: { fontSize: 13, fontWeight: '700', color: '#1E3A8A' },
  pdfSizeLabel: { fontSize: 11, color: '#3B82F6', marginTop: 2 },
  previewHeadingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10 },
  previewHeadingLink: { fontSize: 13, fontWeight: '700', color: '#0F52BA' },
  previewAssessmentCard: { padding: 16 },
  previewIndicatorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  previewIndicatorTitle: { fontSize: 12, fontWeight: '700', color: '#64748B', textTransform: 'uppercase' },
  previewIndicatorValue: { fontSize: 14, fontWeight: '600', color: '#1E293B', lineHeight: 20 },
  detailsActionButtonsContainer: { flexDirection: 'row', marginTop: 24, marginBottom: 40 },
  aiReportContainer: { padding: 16, paddingBottom: 40 },
  radialScoreHero: { padding: 24, alignItems: 'center' },
  radialScoreTopTitle: { fontSize: 12, fontWeight: '700', color: '#64748B', letterSpacing: 1.5, marginBottom: 16 },
  radialCircleBorder: { width: 140, height: 140, borderRadius: 70, borderWidth: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  radialCircleValueText: { fontSize: 48, fontWeight: '900' },
  radialCircleLabelText: { fontSize: 11, color: '#64748B', fontWeight: '700', marginTop: -2, textTransform: 'uppercase' },
  gradeHeaderTitle: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  gradeHeaderDesc: { fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 18, marginTop: 8, paddingHorizontal: 10 },
  tabButtonGroupContainer: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 12, padding: 4, marginBottom: 16 },
  tabButtonElement: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 8 },
  tabButtonElementActive: { backgroundColor: '#0F52BA', shadowColor: '#0F52BA', shadowOpacity: 0.15, shadowOffset: { width: 0, height: 2 } },
  tabButtonElementText: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  tabButtonElementTextActive: { color: '#FFFFFF' },
  tabReportCard: { padding: 20 },
  tabCardInsideHeading: { fontSize: 15, fontWeight: '800', color: '#1E293B', marginBottom: 16 },
  bulletItemRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  bulletPointDot: { width: 6, height: 6, borderRadius: 3, marginTop: 8, marginRight: 10 },
  bulletItemText: { fontSize: 13.5, color: '#475569', lineHeight: 20, flex: 1 },
  investorListCard: { padding: 18 },
  investorCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarBoxCircle: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  avatarBoxText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  investorFirmName: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  investorRepName: { fontSize: 12, color: '#64748B', marginTop: 2 },
  matchBadgePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FCA5A5', borderRadius: 8, paddingVertical: 4, paddingHorizontal: 8 },
  matchBadgeValue: { fontSize: 10, fontWeight: '800', color: '#EF4444' },
  investorBioText: { fontSize: 13, color: '#475569', lineHeight: 18, marginBottom: 12 },
  investorCardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  investorMetricLabel: { fontSize: 9, fontWeight: '800', color: '#94A3B8', letterSpacing: 0.5 },
  investorMetricValue: { fontSize: 14, fontWeight: '800', color: '#1E293B', marginTop: 2 },
  viewProfileBtnInline: { height: 38, paddingHorizontal: 16, borderRadius: 8 },
  chatBtnCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#BFDBFE' },
  chatBtnCircleLocked: { backgroundColor: '#F1F5F9', borderColor: '#E2E8F0' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', justifyContent: 'flex-end' },
  bottomSheetContainer: { backgroundColor: '#F8FAFC', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '90%', paddingTop: 16 },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderColor: '#E2E8F0' },
  modalSheetTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  modalSheetItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: '#E2E8F0' },
  modalSheetItemActive: { backgroundColor: '#EFF6FF' },
  modalSheetItemText: { fontSize: 15, color: '#334155' },
  modalSheetItemTextActive: { color: '#0F52BA', fontWeight: '700' },
  sheetScrollBody: { padding: 20 },
  sheetHeroBox: { alignItems: 'center', marginBottom: 20 },
  avatarBoxCircleLarge: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 2 },
  avatarBoxTextLarge: { color: '#FFFFFF', fontSize: 32, fontWeight: '800' },
  sheetFirmTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  sheetRepLabel: { fontSize: 13, color: '#64748B', marginTop: 4 },
  sheetMatchTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FCA5A5', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 8, marginTop: 12 },
  sheetMatchVal: { fontSize: 11, fontWeight: '800', color: '#EF4444' },
  sheetSectionBox: { marginBottom: 16 },
  sheetSectionHeading: { fontSize: 12, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  sheetSectionParagraph: { fontSize: 13.5, color: '#334155', lineHeight: 18 },
  sheetSplitGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  sheetGridCell: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, marginHorizontal: 4 },
  sheetCellLabel: { fontSize: 8.5, fontWeight: '800', color: '#94A3B8', letterSpacing: 0.5 },
  sheetCellValue: { fontSize: 13, fontWeight: '800', color: '#1E293B', marginTop: 4 },
  lockedSheetCallout: { flexDirection: 'row', backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: '#FDE68A', borderRadius: 12, padding: 12, marginTop: 10, alignItems: 'flex-start', marginBottom: 20 },
  lockedSheetCalloutText: { fontSize: 12, fontWeight: '600', color: '#B45309', flex: 1, lineHeight: 16 },
  chatSearchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, paddingHorizontal: 12, marginHorizontal: 16, marginVertical: 12, height: 44 },
  chatSearchInput: { flex: 1, fontSize: 14, color: '#0F172A', paddingVertical: 8 },
  chatListScroll: { paddingHorizontal: 16, paddingBottom: 40 },
  chatRowItem: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', padding: 14, marginBottom: 12, alignItems: 'center', position: 'relative' },
  chatRowItemUnread: { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
  chatRowAvatarCircle: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  chatRowAvatarText: { fontSize: 20, color: '#FFFFFF', fontWeight: '800' },
  chatActiveGreenDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#10B981', borderWidth: 2, borderColor: '#FFFFFF', position: 'absolute', bottom: -2, right: -2 },
  chatRowHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chatRowFirmTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A', flex: 1, marginRight: 6 },
  chatRowTime: { fontSize: 10, color: '#94A3B8', fontWeight: '600' },
  chatRowRepName: { fontSize: 11, color: '#64748B', marginTop: 1 },
  chatRowLastMsg: { fontSize: 12, color: '#64748B', marginTop: 4 },
  chatRowLastMsgUnread: { color: '#1E293B', fontWeight: '700' },
  chatUnreadIndicatorDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3B82F6', position: 'absolute', top: '50%', right: 12, marginTop: -4 },
  chatHeader: { height: 60, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 12, elevation: 3 },
  chatHeaderAvatar: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  chatHeaderAvatarText: { fontSize: 16, color: '#FFFFFF', fontWeight: '800' },
  chatHeaderName: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  activeDotIndicatorSmall: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981', marginRight: 4 },
  chatHeaderSubText: { fontSize: 11, color: '#64748B' },
  chatMessengerScroll: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 24 },
  safetyDisclaimerChat: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ECFDF5', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, alignSelf: 'center', marginBottom: 16, borderWidth: 0.5, borderColor: '#A7F3D0' },
  safetyDisclaimerChatText: { fontSize: 10, color: '#047857', fontWeight: '600' },
  chatBubbleRow: { width: '100%', flexDirection: 'row', marginVertical: 4 },
  chatBubbleRowStartup: { justifyContent: 'flex-end' },
  chatBubbleRowInvestor: { justifyContent: 'flex-start' },
  chatBubbleBase: { padding: 12, borderRadius: 16, maxWidth: '75%' },
  chatBubbleStartup: { backgroundColor: '#0F52BA', borderBottomRightRadius: 2 },
  chatBubbleInvestor: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderBottomLeftRadius: 2 },
  chatBubbleText: { fontSize: 14, lineHeight: 19 },
  chatBubbleTextStartup: { color: '#FFFFFF' },
  chatBubbleTextInvestor: { color: '#1E293B' },
  chatBubbleTime: { fontSize: 8, marginTop: 4, alignSelf: 'flex-end', fontWeight: '600' },
  chatBubbleTimeStartup: { color: '#E0F2FE' },
  chatBubbleTimeInvestor: { color: '#94A3B8' },
  typingIndicatorText: { fontSize: 12, color: '#64748B', fontStyle: 'italic' },
  chatInputBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderColor: '#E2E8F0' },
  chatInputText: { flex: 1, backgroundColor: '#F1F5F9', borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, fontSize: 14, color: '#0F172A', marginRight: 10 },
  chatSendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#0F52BA', alignItems: 'center', justifyContent: 'center' },
  chatSendBtnDisabled: { backgroundColor: '#CBD5E1' },
  profileHeroCard: { padding: 24, alignItems: 'center', backgroundColor: '#FFFFFF' },
  profileHeroAvatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 2, borderColor: '#DBEAFE' },
  profileHeroAvatarText: { fontSize: 28, color: '#0F52BA', fontWeight: '800' },
  profileHeroName: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  profileHeroDomain: { fontSize: 13, color: '#64748B', marginTop: 4 },
  profileHeroLocation: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  profileHeroLocationText: { fontSize: 12.5, color: '#64748B', fontWeight: '600' },
  metaDetailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  metaDetailLabel: { fontSize: 11, fontWeight: '800', color: '#94A3B8', letterSpacing: 0.5 },
  metaDetailValue: { fontSize: 13, fontWeight: '700', color: '#334155' },
  notificationsHeadingRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6 },
  notifActionLink: { fontSize: 13, fontWeight: '700', color: '#0F52BA', marginLeft: 20 },
  notifActionDisabled: { color: '#CBD5E1' },
  notifCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12, alignItems: 'flex-start', position: 'relative' },
  notifCardUnread: { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
  notifIconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  notifMetaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notifTitle: { fontSize: 14, fontWeight: '600', color: '#64748B', flex: 1 },
  notifTitleUnread: { color: '#0F172A', fontWeight: '800' },
  notifTimeText: { fontSize: 10, color: '#94A3B8', fontWeight: '600', marginLeft: 10 },
  notifMessageText: { fontSize: 12.5, color: '#64748B', lineHeight: 16, marginTop: 4, paddingRight: 6 },
  unreadDotIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3B82F6', position: 'absolute', top: 16, right: 12 },
  settingToggleItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggleTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  toggleSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  languageToggleContainer: { flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 8, padding: 3 },
  langSelectBtn: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6 },
  langSelectBtnActive: { backgroundColor: '#0F52BA' },
  langSelectBtnText: { fontSize: 11, fontWeight: '800', color: '#64748B' },
  langSelectBtnTextActive: { color: '#FFFFFF' },
  passwordFeedbackText: { fontSize: 12, fontWeight: '700', color: '#10B981', marginTop: 10, textAlign: 'center' },
  chatAttachmentBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  pdfPreviewBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderTopWidth: 1,
    borderColor: '#DBEAFE',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  pdfPreviewIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  pdfPreviewName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  pdfPreviewSize: {
    fontSize: 11,
    color: '#3B82F6',
    marginTop: 2,
  },
  pdfPreviewClose: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pdfCardInBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    width: '100%',
    minWidth: 180,
    maxWidth: 240,
  },
  pdfCardInBubbleStartup: {
    backgroundColor: '#0D47A1',
    borderColor: '#1565C0',
  },
  pdfCardInBubbleBot: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  pdfCardTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  pdfCardTitleStartup: {
    color: '#FFFFFF',
  },
  pdfCardTitleBot: {
    color: '#1E293B',
  },
  pdfCardSubtitle: {
    fontSize: 10,
    marginTop: 2,
  },
  pdfCardSubtitleStartup: {
    color: '#93C5FD',
  },
  pdfCardSubtitleBot: {
    color: '#64748B',
  },
});