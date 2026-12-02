<x-guest-layout>
    <div class="mb-4 text-sm text-gray-600">
        {{ __('Your email address is not verified yet. Verify it before accessing protected OrgTrack pages. If you did not receive the email, you can request another link below.') }}
    </div>

    @if (session('status') === 'verification-link-sent')
        <div class="email-verification-notice email-verification-notice--success mb-4" role="status" aria-live="polite">
            {{ __('A new verification link has been sent. Check your inbox; the link expires in 60 minutes.') }}
        </div>
    @elseif (session('verification-error') || $errors->has('email'))
        <div class="email-verification-notice email-verification-notice--error mb-4" role="alert">
            {{ session('verification-error', $errors->first('email')) }}
        </div>
    @endif

    <div class="email-verification-actions mt-4 flex items-center justify-between">
        <form method="POST" action="{{ route('verification.send') }}">
            @csrf

            <div>
                <x-button class="email-verification-submit">
                    {{ __('Resend Verification Email') }}
                </x-button>
            </div>
        </form>

        <form method="POST" action="{{ route('logout') }}" data-logout-confirm>
            @csrf

            <button type="submit" class="email-verification-logout underline text-sm text-gray-600 hover:text-gray-900 rounded-md">
                {{ __('Log Out') }}
            </button>
        </form>
    </div>
</x-guest-layout>
