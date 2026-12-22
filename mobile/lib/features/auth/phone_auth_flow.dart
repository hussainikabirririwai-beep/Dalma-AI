import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

import '../../core/theme/theme_controller.dart';

const _apiBaseUrl = String.fromEnvironment(
  'DALMA_API_BASE_URL',
  defaultValue: 'http://10.0.2.2:3000/api/v1',
);

class AuthLandingPage extends StatelessWidget {
  const AuthLandingPage({required this.themeController, super.key});

  final ThemeController themeController;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(
        actions: [
          PopupMenuButton<ThemeMode>(
            tooltip: 'Choose appearance',
            initialValue: themeController.themeMode,
            onSelected: themeController.setThemeMode,
            itemBuilder: (context) => const [
              PopupMenuItem(value: ThemeMode.system, child: Text('System theme')),
              PopupMenuItem(value: ThemeMode.light, child: Text('Light mode')),
              PopupMenuItem(value: ThemeMode.dark, child: Text('Dark mode')),
            ],
            icon: const Icon(Icons.palette_outlined),
          ),
        ],
      ),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 480),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    width: 100,
                    height: 100,
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        colors: [
                          Color(0xFF08D9E8),
                          Color(0xFF145BFF),
                          Color(0xFF762BFF),
                        ],
                      ),
                      borderRadius: BorderRadius.circular(28),
                    ),
                    child: const Icon(
                      Icons.auto_awesome,
                      color: Colors.white,
                      size: 50,
                    ),
                  ),
                  const SizedBox(height: 24),
                  Text(
                    'DALMA',
                    style: theme.textTheme.headlineLarge?.copyWith(
                      fontWeight: FontWeight.w800,
                      letterSpacing: 5,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'CREATE • EDIT • LEARN • GROW',
                    style: theme.textTheme.labelLarge?.copyWith(
                      color: theme.colorScheme.secondary,
                      letterSpacing: 1.1,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'YOUR AI CREATIVE PARTNER',
                    style: theme.textTheme.bodySmall,
                  ),
                  const SizedBox(height: 40),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: () => _openAuth(context, 'Create account'),
                      child: const Text('Create account'),
                    ),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton(
                      onPressed: () => _openAuth(context, 'Log in'),
                      child: const Text('Log in'),
                    ),
                  ),
                  TextButton(
                    onPressed: () => _openAuth(context, 'Recover account'),
                    child: const Text('Forgot access to your account?'),
                  ),
                  const SizedBox(height: 20),
                  Text(
                    'Secure phone verification',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  void _openAuth(BuildContext context, String title) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => PhoneAuthPage(title: title),
      ),
    );
  }
}

class PhoneAuthPage extends StatefulWidget {
  const PhoneAuthPage({required this.title, super.key});

  final String title;

  @override
  State<PhoneAuthPage> createState() => _PhoneAuthPageState();
}

class _PhoneAuthPageState extends State<PhoneAuthPage> {
  final _phoneController = TextEditingController();
  final _codeController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  bool _codeRequested = false;
  bool _busy = false;
  String? _message;
  bool _isError = false;

  @override
  void dispose() {
    _phoneController.dispose();
    _codeController.dispose();
    super.dispose();
  }

  Future<void> _requestCode() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _busy = true;
      _message = null;
    });

    try {
      final response = await http
          .post(
            Uri.parse('$_apiBaseUrl/auth/otp/request'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'phoneNumber': _phoneController.text.trim()}),
          )
          .timeout(const Duration(seconds: 15));

      if (response.statusCode == 202) {
        setState(() {
          _codeRequested = true;
          _message = 'If the request is eligible, a verification code will be sent.';
          _isError = false;
        });
      } else {
        _showApiError(response);
      }
    } catch (_) {
      setState(() {
        _message = 'Cannot reach DALMA right now. Check your connection and try again.';
        _isError = true;
      });
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _verifyCode() async {
    if (_codeController.text.trim().length != 6) {
      setState(() {
        _message = 'Enter the six-digit verification code.';
        _isError = true;
      });
      return;
    }

    setState(() {
      _busy = true;
      _message = null;
    });

    try {
      final response = await http
          .post(
            Uri.parse('$_apiBaseUrl/auth/otp/verify'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'phoneNumber': _phoneController.text.trim(),
              'code': _codeController.text.trim(),
            }),
          )
          .timeout(const Duration(seconds: 15));

      if (response.statusCode == 200) {
        setState(() {
          _message = 'Phone verified. Account session setup is the next step.';
          _isError = false;
        });
      } else {
        _showApiError(response);
      }
    } catch (_) {
      setState(() {
        _message = 'Cannot reach DALMA right now. Check your connection and try again.';
        _isError = true;
      });
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _showApiError(http.Response response) {
    String message = 'Phone verification is not available yet.';
    try {
      final body = jsonDecode(response.body);
      if (body is Map<String, dynamic> && body['message'] is String) {
        message = body['message'] as String;
      }
    } catch (_) {
      // Keep the safe generic message when the server response is not JSON.
    }
    setState(() {
      _message = message;
      _isError = true;
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(widget.title)),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      _codeRequested ? 'Verify your phone' : 'Your phone number',
                      style: theme.textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      _codeRequested
                          ? 'Enter the six-digit code if you received one.'
                          : 'Use your international phone format, for example +2348012345678.',
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(height: 28),
                    TextFormField(
                      controller: _phoneController,
                      enabled: !_codeRequested && !_busy,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'Phone number',
                        hintText: '+2348012345678',
                        prefixIcon: Icon(Icons.phone_outlined),
                        border: OutlineInputBorder(),
                      ),
                      validator: (value) {
                        final phone = value?.trim() ?? '';
                        if (!RegExp(r'^\+[1-9]\d{7,14}$').hasMatch(phone)) {
                          return 'Enter a valid number with country code.';
                        }
                        return null;
                      },
                    ),
                    if (_codeRequested) ...[
                      const SizedBox(height: 16),
                      TextField(
                        controller: _codeController,
                        enabled: !_busy,
                        keyboardType: TextInputType.number,
                        maxLength: 6,
                        decoration: const InputDecoration(
                          labelText: '6-digit verification code',
                          prefixIcon: Icon(Icons.lock_outline),
                          border: OutlineInputBorder(),
                          counterText: '',
                        ),
                      ),
                    ],
                    const SizedBox(height: 20),
                    FilledButton(
                      onPressed: _busy
                          ? null
                          : (_codeRequested ? _verifyCode : _requestCode),
                      child: _busy
                          ? const SizedBox(
                              width: 20,
                              height: 20,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : Text(_codeRequested ? 'Verify code' : 'Continue'),
                    ),
                    if (_codeRequested)
                      TextButton(
                        onPressed: _busy
                            ? null
                            : () => setState(() {
                                  _codeRequested = false;
                                  _codeController.clear();
                                  _message = null;
                                }),
                        child: const Text('Change phone number'),
                      ),
                    if (_message != null) ...[
                      const SizedBox(height: 16),
                      Text(
                        _message!,
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: _isError
                              ? theme.colorScheme.error
                              : theme.colorScheme.primary,
                        ),
                      ),
                    ],
                    const SizedBox(height: 24),
                    Text(
                      'Never share your verification code with anyone.',
                      textAlign: TextAlign.center,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
