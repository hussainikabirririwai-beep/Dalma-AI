import 'package:flutter/material.dart';

import 'dalma_colors.dart';

abstract final class DalmaTheme {
  static ThemeData get light {
    final scheme = ColorScheme.fromSeed(
      seedColor: DalmaColors.deepBlue,
      brightness: Brightness.light,
      primary: DalmaColors.deepBlue,
      secondary: DalmaColors.purple,
      surface: Colors.white,
      error: DalmaColors.errorRed,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: scheme,
      scaffoldBackgroundColor: DalmaColors.cream,
      cardColor: Colors.white,
      dividerColor: DalmaColors.lightBorder,
      appBarTheme: const AppBarTheme(
        backgroundColor: DalmaColors.cream,
        foregroundColor: DalmaColors.lightPrimaryText,
        elevation: 0,
        centerTitle: false,
      ),
      textTheme: ThemeData.light().textTheme.apply(
            bodyColor: DalmaColors.lightPrimaryText,
            displayColor: DalmaColors.lightPrimaryText,
          ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: DalmaColors.deepBlue,
          foregroundColor: Colors.white,
          minimumSize: const Size(48, 48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 1,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: DalmaColors.lightBorder),
        ),
      ),
    );
  }

  static ThemeData get dark {
    final scheme = ColorScheme.fromSeed(
      seedColor: DalmaColors.deepBlue,
      brightness: Brightness.dark,
      primary: DalmaColors.electricBlue,
      secondary: DalmaColors.cyan,
      surface: DalmaColors.darkSurface,
      error: DalmaColors.errorRed,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: scheme,
      scaffoldBackgroundColor: DalmaColors.darkNavy,
      cardColor: DalmaColors.darkSurface,
      dividerColor: DalmaColors.darkElevated,
      appBarTheme: const AppBarTheme(
        backgroundColor: DalmaColors.darkNavy,
        foregroundColor: Color(0xFFF7F8FC),
        elevation: 0,
        centerTitle: false,
      ),
      textTheme: ThemeData.dark().textTheme.apply(
            bodyColor: const Color(0xFFF7F8FC),
            displayColor: const Color(0xFFF7F8FC),
          ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: DalmaColors.deepBlue,
          foregroundColor: Colors.white,
          minimumSize: const Size(48, 48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
      ),
      cardTheme: CardThemeData(
        color: DalmaColors.darkSurface,
        elevation: 2,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: DalmaColors.darkElevated),
        ),
      ),
    );
  }
}
