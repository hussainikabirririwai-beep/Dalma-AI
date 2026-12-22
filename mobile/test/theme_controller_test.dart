import 'package:dalma/core/theme/theme_controller.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  test('defaults to system appearance when no preference exists', () async {
    final preferences = await SharedPreferences.getInstance();
    final controller = ThemeController(preferences);

    expect(controller.themeMode, ThemeMode.system);
  });

  test('persists light appearance preference', () async {
    final preferences = await SharedPreferences.getInstance();
    final controller = ThemeController(preferences);

    await controller.setThemeMode(ThemeMode.light);

    expect(controller.themeMode, ThemeMode.light);
    expect(preferences.getString('dalma.theme_mode'), 'light');
  });

  test('persists dark appearance preference', () async {
    final preferences = await SharedPreferences.getInstance();
    final controller = ThemeController(preferences);

    await controller.setThemeMode(ThemeMode.dark);

    expect(controller.themeMode, ThemeMode.dark);
    expect(preferences.getString('dalma.theme_mode'), 'dark');
  });
}
