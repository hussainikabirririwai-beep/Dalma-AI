import 'package:dalma/core/theme/theme_controller.dart';
import 'package:dalma/main.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets('renders DALMA authentication landing screen', (tester) async {
    final preferences = await SharedPreferences.getInstance();
    final themeController = ThemeController(preferences);

    await tester.pumpWidget(DalmaApp(themeController: themeController));

    expect(find.text('DALMA'), findsOneWidget);
    expect(find.bySemanticsLabel('DALMA logo'), findsOneWidget);
    expect(find.text('Create account'), findsOneWidget);
    expect(find.text('Log in'), findsOneWidget);
    expect(find.text('Secure phone verification'), findsOneWidget);
  });
}
