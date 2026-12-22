import 'package:flutter/material.dart';

class DalmaMark extends StatelessWidget {
  const DalmaMark({this.size = 100, super.key});

  final double size;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: 'DALMA logo',
      image: true,
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              Color(0xFF08D9E8),
              Color(0xFF145BFF),
              Color(0xFF762BFF),
            ],
          ),
          borderRadius: BorderRadius.circular(size * 0.28),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF145BFF).withValues(alpha: 0.22),
              blurRadius: size * 0.22,
              offset: Offset(0, size * 0.08),
            ),
          ],
        ),
        child: CustomPaint(painter: _DalmaMarkPainter()),
      ),
    );
  }
}

class _DalmaMarkPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    final dOutline = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.stroke
      ..strokeWidth = w * 0.075
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final dPath = Path()
      ..moveTo(w * 0.27, h * 0.2)
      ..lineTo(w * 0.47, h * 0.2)
      ..cubicTo(w * 0.76, h * 0.2, w * 0.83, h * 0.34, w * 0.83, h * 0.5)
      ..cubicTo(w * 0.83, h * 0.66, w * 0.76, h * 0.8, w * 0.47, h * 0.8)
      ..lineTo(w * 0.27, h * 0.8)
      ..close();
    canvas.drawPath(dPath, dOutline);

    final ribbon = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = w * 0.09
      ..strokeCap = StrokeCap.round
      ..shader = const LinearGradient(
        colors: [Color(0xFF08D9E8), Color(0xFFF7F4EC), Color(0xFFF2C14E)],
      ).createShader(Offset.zero & size);

    final ribbonPath = Path()
      ..moveTo(w * 0.34, h * 0.64)
      ..cubicTo(w * 0.45, h * 0.56, w * 0.57, h * 0.43, w * 0.72, h * 0.34);
    canvas.drawPath(ribbonPath, ribbon);

    final pixelPaint = Paint()..color = const Color(0xFFF2C14E);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(w * 0.69, h * 0.13, w * 0.075, h * 0.075),
        Radius.circular(w * 0.012),
      ),
      pixelPaint,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(w * 0.79, h * 0.19, w * 0.045, h * 0.045),
        Radius.circular(w * 0.008),
      ),
      pixelPaint,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(w * 0.73, h * 0.25, w * 0.035, h * 0.035),
        Radius.circular(w * 0.006),
      ),
      pixelPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
