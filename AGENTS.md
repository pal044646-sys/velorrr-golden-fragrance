<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Express storefront theme roles through the semantic tokens in `src/styles.css` so every page and shared control stays consistent when the palette changes.
- Keep homepage photography and copy in separate full-width bands so product details remain unobstructed on phones and desktop.
- Support chat threads are owned by a random per-browser visitor key and read/written only through server functions; order data reaches the AI only after order number + access code match, so no customer data leaks between shoppers.
