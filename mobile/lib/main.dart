import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'core/theme/dalma_theme.dart';
import 'core/theme/theme_controller.dart';
import 'features/auth/phone_auth_flow.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final preferences = await SharedPreferences.getInstance();
  runApp(DalmaApp(themeController: ThemeController(preferences)));
}

class DalmaApp extends StatelessWidget {
  const DalmaApp({required this.themeController, super.key});

  final ThemeController themeController;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: themeController,
      builder: (context, _) {
        return MaterialApp(
          title: 'DALMA',
          debugShowCheckedModeBanner: false,
          theme: DalmaTheme.light,
          darkTheme: DalmaTheme.dark,
          themeMode: themeController.themeMode,
          home: AuthLandingPage(themeController: themeController),
        );
      },
    );
  }
}
