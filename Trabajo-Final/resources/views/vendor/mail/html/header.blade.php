@props(['url'])
@php
    $tienda = rtrim(config('app.frontend_url'), '/');
@endphp
<tr>
<td class="header">
<a href="{{ $tienda }}" style="display: inline-block; text-decoration: none;">
<span style="display: block; font-size: 19px; font-weight: bold; color: #3d4852;">{{ $slot }}</span>
<img src="{{ $tienda }}/logo-128.png" alt="" width="64" height="64"
     style="display: block; margin: 10px auto 0; width: 64px; height: 64px; border: 0; border-radius: 50%;">
</a>
</td>
</tr>