const rawConfig = {
  MEMORY_LEAK_RISK: [
    "Context",
    "Activity",
    "Fragment",
    "View",
    "ViewGroup",
    "WebView",
    "Binding",
    "ViewBinding",
    "DataBinding",
    "LiveData",
    "observeForever",
    "registerReceiver",
    "WeakReference",
    "Static",
    "@Singleton",
    "@ActivityScoped",
    "ValueAnimator",
    "ObjectAnimator",
    "LottieAnimationView",
    "bindService",
    "ServiceConnection"
  ],
  LIFECYCLE_RISK: [
    "lifecycleScope",
    "viewLifecycleOwner",
    "repeatOnLifecycle",
    "Handler",
    "postDelayed",
    "Timer",
    "collectAsStateWithLifecycle",
    "LaunchedEffect",
    "DisposableEffect",
    "SideEffect",
    "rememberCoroutineScope",
    "SavedStateHandle"
  ],
  BACKGROUND_TASK_RISK: [
    "GlobalScope",
    "CoroutineScope",
    "launch",
    "async",
    "Thread",
    "WorkManager",
    "Executors",
    "ThreadPoolExecutor",
    "ScheduledExecutorService",
    "AsyncTask",
    "MutableStateFlow",
    "runBlocking",
    "Observable",
    "subscribe",
    "CompositeDisposable"
  ],
  ENERGY_RESOURCE_RISK: [
    "WakeLock",
    "FusedLocationProviderClient",
    "SensorManager",
    "AlarmManager",
    "while_loop",
    "for_loop"
  ],
  IO_AND_RESOURCE_RISK: [
    "FileInputStream",
    "FileOutputStream",
    "FileReader",
    "FileWriter",
    "BufferedReader",
    "BufferedWriter",
    "Socket",
    "HttpURLConnection",
    "Cursor",
    "BitmapFactory",
    "decodeStream",
    "SQLiteDatabase",
    "RoomDatabase"
  ],
  SECURITY_RISK: [
    "http://",
    "API_KEY",
    "SECRET",
    "PASSWORD",
    "ACCESS_TOKEN",
    "Bearer",
    "addJavascriptInterface",
    "setJavaScriptEnabled",
    "FLAG_MUTABLE"
  ],
  MAIN_THREAD_RISK: ["commit", "fromJson", "parse"]
};

const ruleDictionary = Object.create(null);
for (const [category, tokens] of Object.entries(rawConfig)) {
  for (const token of tokens) {
    ruleDictionary[token] = category;
  }
}

module.exports = { ruleDictionary };
