import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/errors/api_exception.dart';
import '../../../core/network/api_client.dart';
import '../data/models/assistant_models.dart';
import '../data/repositories/assistant_repository.dart';
import '../data/services/assistant_api_service.dart';

final assistantRepositoryProvider = Provider<AssistantRepository>((ref) {
  return AssistantRepository(AssistantApiService(ref.watch(dioProvider)));
});

final assistantFaqsProvider = FutureProvider<List<Faq>>((ref) {
  return ref.watch(assistantRepositoryProvider).faqs();
});

final assistantChatProvider =
    AsyncNotifierProvider<AssistantChatController, List<ChatMessage>>(
  AssistantChatController.new,
);

class AssistantChatController extends AsyncNotifier<List<ChatMessage>> {
  @override
  Future<List<ChatMessage>> build() async => const [];

  Future<void> send(String message) async {
    final trimmed = message.trim();
    if (trimmed.isEmpty) return;
    final current = state.value ?? const <ChatMessage>[];
    state = AsyncData([
      ...current,
      ChatMessage(role: ChatRole.user, text: trimmed),
    ]);

    try {
      final answer = await ref.read(assistantRepositoryProvider).ask(trimmed);
      final latest = state.value ?? current;
      state = AsyncData([
        ...latest,
        ChatMessage(
          role: ChatRole.assistant,
          text: answer.answer,
          suggestedAction: answer.suggestedAction,
        ),
      ]);
    } catch (error) {
      final latest = state.value ?? current;
      state = AsyncData([
        ...latest,
        ChatMessage(
          role: ChatRole.assistant,
          text: ApiException.describe(error),
        ),
      ]);
    }
  }

  void reset() => state = const AsyncData([]);
}
